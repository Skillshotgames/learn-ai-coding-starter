import pytest

from sloperator.errors import LexicalError
from sloperator.lexer import TokenType, tokenize


def test_backslash_before_newline_is_a_lexical_error():
    """A backslash followed by a raw newline is an unknown escape.

    The scanner consumes the newline as the escaped character, so the message
    currently embeds it verbatim instead of reporting an unterminated string.
    This pins the current behavior; changing it should update this test.
    """
    with pytest.raises(LexicalError) as info:
        tokenize("“a\\\nb”")

    assert info.value.line == 1
    assert info.value.message == "unknown escape sequence '\\\n'"


def test_comment_newline_advances_the_line_counter():
    tokens = tokenize("— comment\nx")
    assert tokens[0].type is TokenType.IDENTIFIER
    assert tokens[0].line == 2


def test_consecutive_comment_lines_advance_the_line_counter_once_each():
    tokens = tokenize("— one\n— two\nx")
    assert tokens[0].line == 3


def test_comment_at_end_of_file_does_not_increment_past_eof():
    tokens = tokenize("— comment without a newline")
    assert tokens[0].type is TokenType.EOF
    assert tokens[0].line == 1


def test_comment_on_last_line_of_file_increments_eof_line():
    tokens = tokenize("— last line\n")
    assert tokens[0].type is TokenType.EOF
    assert tokens[0].line == 2
