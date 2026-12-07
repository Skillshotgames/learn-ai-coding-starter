import pytest

from sloperator.runner import run_source


def test_not_operator_negates_booleans():
    result = run_source("hallucinate(!✅, !❌, !!✅)✨")

    assert result.stderr == ""
    assert result.exit_code == 0
    assert result.stdout == "❌ ✅ ✅\n"


def test_not_binds_tighter_than_equality():
    result = run_source("hallucinate(!❌ == ✅)✨")

    assert result.stderr == ""
    assert result.exit_code == 0
    assert result.stdout == "✅\n"


@pytest.mark.parametrize(
    ("operand", "type_name"),
    [
        ("1", "number"),
        ("“text”", "string"),
        ("nothing()", "nil"),
    ],
)
def test_not_requires_a_boolean(operand: str, type_name: str):
    source = f"clanker nothing() {{ }}\nhallucinate(!{operand})✨"
    result = run_source(source)

    assert result.exit_code == 1
    assert result.stderr.rstrip("\n") == (
        f"SlopLang runtime error at line 2: operand of unary '!' must be a boolean, got {type_name}"
    )
