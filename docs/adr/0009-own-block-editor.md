# 0009 · A tap-first ForgeScript block editor

## Context

Children use small touch screens and shared school PCs. They need to build and rearrange programs without precise dragging, and to follow the same source line and robot action in both views.

## Decision

Build an HTML editor over a pure recursive document. An action is one statement, a repeat owns a statement list, and a stable ID identifies each block through moves and playback. Palette taps insert at a visible gap. Pointer handles, labelled buttons and keyboard controls share model operations. The program exposes an accessible tree.

Use the existing ForgeScript formatter, checker and runner. Compile the document once per edit and index the resulting source map during playback. The browser's pointer events cover touch and mouse without a drag library. This keeps Blockly and its runtime cost out of the phone download.

## Consequences

We maintain keyboard focus, dragging, nesting rules and undo history ourselves. Phase 2 can add discriminated statement variants with child lists for while, if and def. Existing documents, IDs, engine states and playback frames keep their meanings. An empty repeat emits a placeholder pass for readable Python and must be filled before Run.
