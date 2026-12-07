---
name: create-test-program
description: Add an example program and an exact-output test for a SlopLang language feature
---

# Create a test program

Given a language feature, add a runnable example plus a test that pins its exact
output.

## Steps

1. **Read the spec.** Open `docs/spec.md` and find the section covering the
   feature (syntax, values, operators, errors, grammar). Do not invent syntax;
   use the documented forms. SlopLang requires `✨` terminators and curly string
   quotes `“ ”` — straight quotes are lexical errors.
2. **Write the example** in `examples/<feature>.slop`, using a short, descriptive
   name in the existing style. It must be deterministic, exit `0`, and print a
   non-empty result. `tests/test_examples.py` auto-discovers every
   `examples/*.slop`, so the example must also pass that suite.
3. **Add an exact-output test** in `tests/test_example_outputs.py`. If the file
   does not exist, create it with this pattern:

   ```python
   from pathlib import Path

   from sloperator.runner import run_source

   EXAMPLES = Path(__file__).resolve().parent.parent / "examples"


   def test_<feature>_output():
       source = (EXAMPLES / "<feature>.slop").read_text(encoding="utf-8")
       result = run_source(source)

       assert result.stdout == "<exact expected output>\n"
       assert result.stderr == ""
       assert result.exit_code == 0
   ```

   For each additional feature, append one test function. Assert the complete
   `stdout` (including trailing newlines) rather than a substring.
4. **Format and verify:**

   ```bash
   uv run ruff format
   uv run pytest tests/test_example_outputs.py tests/test_examples.py -q
   ```

   Then run the full validation (`uv run pytest`, `uv run ruff format --check`,
   `uv run ruff check`, `uv run ty check`). Report any failures before changing
   the example or test expectations.
