from sloperator.runner import run_source


def test_ralph_false_never_runs_body():
    result = run_source("ralph ❌ {\n    hallucinate(“never”)✨\n}")

    assert result.stderr == ""
    assert result.exit_code == 0
    assert result.stdout == ""
