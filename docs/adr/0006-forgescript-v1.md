# 0006 · ForgeScript v1

## Context

Children see Python-style source alongside blocks. The game needs to highlight each statement, pause for a host question, and stop an endless program within a predictable budget.

## Decision

Implement a strict Python 3 subset in pure TypeScript. A line lexer records space indentation and source spans. A hand-written parser builds a syntax tree. A separate checker resolves function signatures, checks command placement and arity, validates control flow, and applies level feature flags. Centralized message keys let the UI translate errors.

Each run owns its lexical frames, budgets and suspended generators. It yields a statement before execution and yields host calls with evaluated arguments. The host answers queries on the next step. The language package accepts command signatures from the host so its implementation and tests work independently of a particular world.

## Consequences

Accepted constructs keep Python’s meanings, including local binding rules, signed division, short-circuit operands and implicit returns. V1 explicitly bounds integers, nesting, call depth and steps. A language extension needs a paper example, a syntax tree representation and compatibility cases. CI runs both ForgeScript and CPython against the same valid examples and expected traces. Negative fixtures pin child-facing diagnostics and source spans. These checks establish agreement on the corpus; new syntax and edge cases still need tests.
