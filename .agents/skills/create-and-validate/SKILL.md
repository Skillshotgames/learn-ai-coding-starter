---
name: create-and-validate
description: Create an example and exact-output test for a SlopLang feature, then run project validation
---

# Create and validate

Use this skill when adding a runnable example and regression test for a SlopLang
language feature.

1. Load the **create-test-program** skill and follow its workflow to read
   `docs/spec.md`, add the example under `examples/`, and add the exact-output
   test in `tests/test_example_outputs.py`.
2. Load the **validate** skill and run its checks from the project root.
3. Summarize the results, reporting failures before proposing fixes.

Defer to those skills for the concrete steps and commands; this skill only
chains them together.
