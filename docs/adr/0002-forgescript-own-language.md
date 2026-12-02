# 0002 · ForgeScript as a Python subset

## Context

Bolt must animate one instruction at a time. Learners need to rewind a program and understand errors in terms of what Bolt can do.

## Decision

Build a lexer, parser and step interpreter for a strict subset of Python. Every valid ForgeScript program must also be syntactically valid Python. Robot modules supply callable commands. The interpreter will enforce a hard step limit and report child-friendly errors.

## Consequences

Owning execution makes it possible to record steps for animation and rewind, stop runaway programs, and keep the download tiny. Each syntax addition requires Python compatibility and deterministic stepping tests.
