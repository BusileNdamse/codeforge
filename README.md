# CodeForge

CodeForge is a coding game for ages 8–14. Players teach Bolt, a small robot, by writing ForgeScript programs. Each new module will give Bolt another command. This foundation includes the title screen, level-selection placeholder and offline web app shell.

## Getting started

Use Node 24 (see `.nvmrc`) and pnpm 10.28.2. From the repository root, run

```sh
nvm install
nvm use
npm install --global pnpm@10.28.2
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address Vite prints. Choose Play to visit the level selector. Back returns to the title.

## Checking changes

| Command                             | Purpose                                                             |
| ----------------------------------- | ------------------------------------------------------------------- |
| `pnpm format` / `pnpm format:check` | Apply or verify Prettier formatting                                 |
| `pnpm lint`                         | Run type-aware lint, accessibility lint and package boundary checks |
| `pnpm typecheck`                    | Check package sources, tooling, tests and worker types              |
| `pnpm test`                         | Run Vitest per package with coverage                                |
| `pnpm check`                        | Run lint, type checks, unit tests and builds                        |
| `pnpm test:browser`                 | Build the app and run Chromium navigation, axe and offline checks   |

Install the browser once with `pnpm --filter @codeforge/game exec playwright install --only-shell chromium`. Add `--with-deps` on a fresh Linux host. Run just one package with, for example, `pnpm --filter @codeforge/engine test`.

Before pushing, run the layout checks with `CODEFORGE_LINUX_FONTS=1`.

```sh
CODEFORGE_LINUX_FONTS=1 pnpm test:browser menus.spec.ts phone-planning.spec.ts mission-layout.spec.ts
```

The layout tests serve regular and bold DejaVu Sans and DejaVu Sans Mono from the Ubuntu 2.37-8 packages. The wide-font project uses Mono throughout. All four files and their redistribution notices live under `apps/game/e2e/fonts` and stay out of the game build. [Ubuntu packages](https://packages.ubuntu.com/noble/fonts-dejavu) · [Font licence](apps/game/e2e/fonts/LICENSE)

## Building and using the offline app

Run `pnpm build`, then `pnpm --filter @codeforge/game exec vite preview` to try the production build. Deploy the contents of `apps/game/dist` to a static HTTPS host. On the first online visit, the service worker caches the complete shell. Open the browser’s install option where supported. After caching, both screens work offline. Localhost also supports service workers during testing.

## Workspace

The four pure packages cover simulation (`engine`), ForgeScript (`lang`), level validation (`content`), and mastery (`learning`). `ui` supplies the shared button and design tokens. `apps/game` owns the browser interface. The [architecture decisions](docs/adr/) describe the tools, language and boundaries.
