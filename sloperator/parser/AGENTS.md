# Parser Conventions

- **One method per grammar rule.** Name the method after the rule (`expression`,
  `logic_or`, `comparison`, `term`, `unary`, `call`, `primary`, `var_decl`,
  `if_stmt`, …) and have it consume exactly that rule's tokens, delegating
  sub-rules to their own methods. Reserve helpers for shared machinery such as
  `match`, `check`, `expect`, and `error` — not for extra grammar levels.
- **Syntax errors must describe the token that was found.** Raise through
  `self.error(token, message)` so the message ends with
  `, found '<lexeme>'` (or `, but reached end of file` for EOF), e.g.
  `expected '}' to close block, found 'slop'`. Pass the offending token rather
  than constructing `SlopSyntaxError` from a line number when the failure comes
  from an unexpected/missing token.
