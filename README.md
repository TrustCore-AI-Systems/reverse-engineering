<div align="center">

# TrustCore Reverse Engineering Lab

**Eight bytes. Five instructions. Can you find the formula?**

[**Download the free lab**](https://github.com/TrustCore-AI-Systems/reverse-engineering/releases/download/v0.1.0/reverse-engineering.html) · [See the release](https://github.com/TrustCore-AI-Systems/reverse-engineering/releases/tag/v0.1.0) · [Verify the examples](#verify-the-examples)

One HTML file · English & suomi · Works offline · No account

</div>

```text
20 00  41 03  6C  41 07  6A
```

These are the instruction bytes of the first built-in WebAssembly function. Step through them and watch the stack turn into **`(x × 3) + 7`**. Set `x = 5` and the browser gives you **22** twice, once from the original module and once from the recovered expression.

[![The lab shows five instructions, the stack after each step and the formula. Both calculations give 22 for an input of 5.](assets/preview.png)](https://github.com/TrustCore-AI-Systems/reverse-engineering/releases/download/v0.1.0/reverse-engineering.html)

## Try a one-minute experiment

Save [reverse-engineering.html](https://github.com/TrustCore-AI-Systems/reverse-engineering/releases/download/v0.1.0/reverse-engineering.html) and open it in a browser with WebAssembly enabled. Select **FI** for Finnish.

1. **Trace the calculation.** In example **01**, select `6C`. Multiplication takes `x` and `3` off the stack and puts `x × 3` back. Select `6A` to see the final addition.
2. **Find a misleading match.** Compare **01** with **03**. At `x = 4`, both give **19**. Move one step to `5` and they give **22** and **17**. The two functions differ on 32 of the 33 inputs.
3. **Keep the evidence.** Download the JSON report. It includes both modules, each stack trace, the recovered formulas and the results for every integer from −16 through 16.

The green bars answer “Does the recovered formula match its own module?” The comparison below answers a different question, “Do these two modules behave alike?”

## What can it recover?

| Example | Expression recovered from the bytes | Result at x = 5 |
| :--- | :--- | ---: |
| 01 | `(x × 3) + 7` | 22 |
| 02 | `x × (x − 2)` | 15 |
| 03 | `32 − ((x × 2) + 5)` | 17 |

This teaching lab includes three small modules written for the demo. It handles one integer input, small constants, addition, subtraction and multiplication. It accepts no file uploads or external programs. Original variable names, comments and formatting cannot be inferred from these examples. Passing a finite set of checks alone cannot prove equivalence for every possible input.

## Verify the examples

From a copy of the repository, run either command with Node.js 22 or newer. No packages to install.

```sh
node verify.cjs
node verify.cjs --json
```

The verifier reads the same script the browser uses, checks it against three independent calculations and tests each ordered pair. It covers **99 sample checks**, **12 signed 32-bit boundary checks** and **6 comparisons**.

## More from TrustCore

Review a public draft for details it could reveal about your software with [Inference Surface Community](https://github.com/TrustCore-AI-Systems/inference-surface-community). For a company review, see [Inference Surface in English](https://trustcore.fi/inference-surface.html) or [yrityskartoitus suomeksi](https://trustcore.fi/inference-surface-fi.html).

© 2026 TrustCore AI Systems Oy · Finland. Free to download and use as a teaching demo.
