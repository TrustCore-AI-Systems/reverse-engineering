'use strict';
// Check only the three built-in functions. No downloads or input files.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

if (process.argv.length > 3 || (process.argv[2] && process.argv[2] !== '--json')) {
  console.error('Usage: node verify.cjs [--json]');
  process.exit(2);
}

const html = fs.readFileSync(path.join(__dirname, 'reverse-engineering.html'), 'utf8');
const parts = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert.ok(parts, 'Missing the core script in the demo');
const {loadExample, reportFor, size} = vm.runInNewContext(
  parts[1] + '\n({loadExample, reportFor, size:examples.length})',
  {WebAssembly}, {timeout: 2000, filename: 'bundled-examples.js'}
);

const expected = [
  ['(x × 3) + 7', x => (Math.imul(x, 3) + 7) | 0],
  ['x × (x − 2)', x => Math.imul(x, x - 2)],
  ['32 − ((x × 2) + 5)', x => (27 - Math.imul(x, 2)) | 0]
];
assert.equal(size, expected.length);
const inputs = Array.from({length: 33}, (_, i) => i - 16);
const boundaries = [-2147483648, -2147483647, 2147483646, 2147483647];
const samples = expected.map(([formula, calculate], i) => {
  const sample = loadExample(i);
  assert.equal(sample.formula, formula);
  assert.equal(sample.steps.at(-1).stack.length, 1);
  assert.equal(sample.steps.at(-1).stack[0], formula);
  assert.equal(sample.checks.length, inputs.length);
  assert.ok(sample.checks.every(Boolean));
  const moduleObject = new WebAssembly.Module(sample.bytes);
  assert.deepEqual(WebAssembly.Module.imports(moduleObject), []);
  assert.deepEqual(WebAssembly.Module.exports(moduleObject), [{name: 'f', kind: 'function'}]);
  for (const x of [...inputs, ...boundaries]) {
    const actual = calculate(x);
    assert.equal(sample.original(x), actual);
    assert.equal(sample.recovered(x), actual);
  }
  return {example: i + 1, formula, atFive: sample.original(5), matches: inputs.length};
});
for (const n of [-1, size, 1.5, '1']) assert.throws(() => loadExample(n), /Unknown example/);

const pairs = [];
for (let i = 0; i < size; i++) {
  for (let j = 0; j < size; j++) {
    if (i === j) continue;
    const r = reportFor(i, j);
    assert.equal(r.verified, true);
    assert.equal(r.count, inputs.length);
    assert.equal(r.rows.length, inputs.length);
    assert.equal(r.first.formula, expected[i][0]);
    assert.equal(r.second.formula, expected[j][0]);
    let changes = 0;
    for (const [k, x] of inputs.entries()) {
      const row = r.rows[k];
      const a = expected[i][1](x), b = expected[j][1](x);
      assert.equal(row.x, x);
      assert.deepEqual([row.a, row.recoveredA, row.b, row.recoveredB], [a, a, b, b]);
      if (a !== b) changes++;
    }
    assert.equal(r.differences, changes);
    pairs.push({first:i + 1, second:j + 1, differences:changes});
  }
}
const checks = inputs.length * size;
const extraChecks = boundaries.length * size;
const result = {status:'PASS', checks, extraChecks, samples, pairs};
if (process.argv[2] === '--json') console.log(JSON.stringify(result, null, 2));
else {
  for (const r of samples) console.log('0' + r.example, r.formula, 'at x = 5 gives', r.atFive);
  console.log('PASS | ' + checks + ' sample checks | ' + extraChecks +
    ' signed i32 edge checks | ' + pairs.length + ' ordered comparisons');
}
