# 0004 · Offline shell and safe updates

## Context

School connections can drop between visits. The first foundation build cached the shell, but a cached navigation could hide an online deployment.

## Decision

Register a worker in production only. Precache the build’s HTML, bundled assets, manifest and icons together under a scope-specific content hash. For in-scope, same-origin GET navigations, try the network first and use the installed HTML after a network or server failure. Other GET requests can use the precache. Activation removes older CodeForge caches for this installation.

## Consequences

The first visit needs a connection. Each installed shell stays paired with its assets. A new worker waits until the next visit to level selection, when that screen requests activation and reloads on controller change. Leaving the screen cancels its reload listener. Other tabs can finish their current activity. The development server runs independently of this lifecycle.
