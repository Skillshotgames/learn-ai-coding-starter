from sloperator.runner import run_source


def test_call_as_argument_to_another_call():
    source = """clanker double(n) {
    ship n * 2✨
}
clanker add(a, b) {
    ship a + b✨
}
hallucinate(add(double(1), double(2)))✨"""
    result = run_source(source)

    assert result.stderr == ""
    assert result.exit_code == 0
    assert result.stdout == "6\n"
