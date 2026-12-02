# 0001 · Monorepo and tooling

## Context

The game and five packages evolve together. School devices need a small static application and contributors need fast feedback.

## Decision

Use pnpm workspaces with one frozen lockfile, TypeScript and Turborepo. Vite bundles the React game from workspace sources. Vitest covers each library. Playwright checks the production shell with axe. Use local React state for the two screens because neither needs a distinct URL or deep link.

## Consequences

Turbo reuses package results. The production app can run from a static host and cache the shell for offline use. Refresh starts at the title. Revisit URL routing when levels need shareable addresses.
