# 0001 · Monorepo and tooling

## Context

The game and five packages evolve together. School devices need a small static application and contributors need fast feedback.

## Decision

Use pnpm workspaces with one frozen lockfile, TypeScript and Turborepo. Vite bundles the React game from workspace sources. Vitest covers each library. Playwright checks the production shell with axe. Use local React state for the two screens because neither needs a distinct URL or deep link.

## Consequences

Turbo reuses package results. The production app can run from a static host and cache the shell for offline use. Refresh starts at the title. Revisit URL routing when levels need shareable addresses.

## Known risks

- `eslint-plugin-jsx-a11y` declares ESLint peers through version 9. CodeForge runs ESLint 10. A deliberate missing-alt probe triggered `jsx-a11y/alt-text`. Re-check peer support and repeat the probe when the plugin updates.
- TypeScript is pinned to 6.0.3 because the current `typescript-eslint` range excludes TypeScript 7. Re-check that range when the parser updates and run type-aware lint and the compiler before raising the pin.
