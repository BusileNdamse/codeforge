# 0005 · World model and replay

## Context

A level author needs to see the shape of a small world in a diff. The renderer will need to show exactly what happened at each instruction and rewind to an earlier step.

## Decision

Store one ASCII string per row and validate versioned definitions before simulation. Split fixed terrain from items when creating a world. Each action returns a new immutable snapshot and ordered events. Bolt can carry one crate, so authors and learners can reason about picking up and dropping without an inventory interface. A failed action halts the run at Bolt’s current position, including the hole tile after a fall. After a successful action, stop as soon as every goal is met.

## Consequences

The same inputs give the same snapshots and events. The renderer can read `states[0]` for the start and `states[i]` after attempt `i`, or resume by passing that snapshot to `applyAction`. Unchanged data is shared across snapshots. A rejected attempt has a snapshot and a failure event. Even the attempt beyond the action budget is visible in the replay, but it performs no world action.
