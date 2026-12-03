# 0003 · Pure package boundary

## Context

The engine, language, content and learning packages must also run in a DOM-free test process. Rendering, browser storage and user input belong to the app.

## Decision

Compile each package’s production source with only the ES2022 standard library and an empty ambient type list. ESLint restricts imports of React, React DOM, Phaser, Blockly and workspace UI code, including subpaths. It also rejects browser globals such as window, document, localStorage and indexedDB.

## Consequences

Pass ordinary TypeScript data across the boundary. Changes that introduce a forbidden import or browser global fail CI. Tests and build tools have their own type-checking context so they cannot supply browser declarations to the production compiler.
