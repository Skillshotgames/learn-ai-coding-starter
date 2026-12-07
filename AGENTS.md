# AGENTS.md

Sloperator is a Python 3.13 tree-walking interpreter for SlopLang. For language
behavior (syntax, values, errors, grammar), see [docs/spec.md](docs/spec.md) —
it is the source of truth; do not re-document it in `README.md`.

## Project layout

- `sloperator.py` — CLI entrypoint (`uv run sloperator.py [--check] <file.slop>`)
- `sloperator/lexer/` — source text to tokens
- `sloperator/parser/` — tokens to AST (nodes in `parser/ast.py`)
- `sloperator/evaluator/` — values, scoped environments, `Interpreter`
- `sloperator/runner.py` — wires the stages; `run_source` returns
  `RunResult(stdout, stderr, exit_code)` and is the preferred test entrypoint
- `tests/`, `examples/`, `playground/`, `docs/`

## Validation

Run all four from the project root before finishing:

```bash
uv run pytest
uv run ruff format --check
uv run ruff check
uv run ty check
```

After any code change, apply the formatter so files are actually formatted:

```bash
uv run ruff format
```

Run a focused test with `uv run pytest tests/test_parser.py::test_name`.
For the comparison precedence regression test, run
`uv run pytest tests/test_comparisons.py`.

## When to add regression tests

Add a regression test whenever you fix a bug or change error behavior: first
write a test that reproduces the failure, then fix it. Put it in the matching
`tests/test_*.py`, and assert exact `stdout`/`stderr`/`exit_code` as the existing
tests do. New `examples/*.slop` files are auto-covered by `tests/test_examples.py`
(they must exit `0` and print something), so add a dedicated test only for
behavior the examples cannot express.
