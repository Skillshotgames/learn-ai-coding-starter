import pytest

from sloperator.runner import run_source


@pytest.mark.parametrize(
    ("source", "expected"),
    [
        ("hallucinate(“” + “slop”)✨", "slop"),
        ("hallucinate(“slop” + “”)✨", "slop"),
        ("hallucinate(“café” + “✨”)✨", "café✨"),
    ],
)
def test_string_addition(source: str, expected: str):
    result = run_source(source)

    assert result.stderr == ""
    assert result.exit_code == 0
    assert result.stdout == f"{expected}\n"
