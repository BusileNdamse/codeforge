# 0008 · Draw the Workshop with Canvas 2D

## Context

Our largest board has 256 tiles. School PCs and low-cost Android phones need to download a small offline shell and show a few short animations. The runner already computes every world snapshot and source span.

## Decision

Lazy-load the Workshop and use the browser’s Canvas 2D API. The playback reducer indexes the timeline. A requestAnimationFrame clock measures elapsed time, and interpolation derives drawable positions between adjacent snapshots. Shape and direction cues supplement colour. HTML supplies the editable source, controls, feedback and screen-reader announcements.

## Consequences

The title screen can load independently. One scene function can draw both an animated frame and a scrubbed snapshot. We own resizing, pixel density, motion preferences and the visual effects. The canvas never interprets code or applies engine actions.

## When to revisit

Reconsider a rendering library if representative levels on target phones exceed the 33 ms average frame budget after profiling and optimising this renderer, or if required scene complexity outgrows it. Compare a prototype against the same frame and download budgets before adopting it.
