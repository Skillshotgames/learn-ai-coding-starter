# Sloperator

A tree-walking interpreter for SlopLang, written in Python.

## Running

```bash
uv run sloperator.py examples/fib.slop          # run a program
uv run sloperator.py --check examples/fib.slop  # check syntax only
```

## Validation

```bash
uv run pytest
uv run ruff format --check
uv run ruff check
uv run ty check
```

## Language

SlopLang files use the `.slop` extension. For the words, values, syntax,
grammar, built-ins, and error behavior, see [docs/spec.md](docs/spec.md).

## Layout

| Path                    | What it is                                             |
| ----------------------- | ------------------------------------------------------ |
| `sloperator.py`         | Command-line entrypoint                                |
| `sloperator/lexer/`     | Source text to tokens                                  |
| `sloperator/parser/`    | Tokens to AST (`ast.py` holds the node definitions)    |
| `sloperator/evaluator/` | Walks the AST: values, environments, the interpreter   |
| `sloperator/runner.py`  | Runs source through all three stages                   |
| `docs/spec.md`          | The language specification                             |
| `examples/`             | Example programs                                       |
| `tests/`                | Pytest suite                                           |
| `playground/`           | A tiny web server and editor page for running programs |

## Playground

```bash
uv run playground/server.py
```

Then open <http://localhost:8080>.
