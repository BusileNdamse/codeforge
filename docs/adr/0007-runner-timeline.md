# ADR 0007 · Compute a complete timeline before playback

**Status** Accepted

## Context

ForgeScript yields statement highlights and host calls. The engine owns Bolt’s position, items, goals and action limit. Step 4 needs to pause, scrub backwards and highlight a query even when Bolt holds still.

## Decision

The runner prepares a program once per edit. Its command catalogue supplies the checker’s signatures, the module needed to unlock each name, player descriptions and the engine mappings used at execution. The language package knows nothing about grid worlds. A level supplies unlocked command names and language features independently.

Simulation consumes the interpreter synchronously. Each statement records its source span and the current engine state. A query records the sensor’s answer and sends that same boolean back on the next interpreter step. Each action records the state and ordered events returned by the engine. Immediately after a winning or failing action, the runner appends an end frame without resuming the interpreter. Unreached statements have no frames. The success block count still measures the whole submitted program.

Normal exhaustion records the remaining goals in definition order. A language fault, including exhaustion of its statement budget, records a runtime outcome and the fault span. Every run ends with one end frame. It highlights the last location, or has no span for empty source. The trail starts at frame zero and adds a point on each change of tile, including revisits and a fall.

## Consequences

Playback and rewind index the same frame array. Scrubbing never executes user code or recalculates sensor answers. Statement, query and end frames share the most recent engine state by reference. Action frames retain the engine’s immutable snapshots, so unchanged world data is shared too.

Startup time and frame storage grow with the run. The interpreter’s step and call-depth limits and the world’s action limit bound ordinary level runs. A new program or world needs a new timeline.
