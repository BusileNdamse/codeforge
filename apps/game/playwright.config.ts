import { defineConfig } from '@playwright/test';
const origin = 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: './e2e',
  workers: process.env.CI ? 2 : 4,
  projects: [
    {
      name: 'isolated',
      fullyParallel: true,
      testIgnore: /session-update\.spec/,
    },
    {
      name: 'wide-font',
      testMatch:
        /(?:factory|coaching-layout|phone-planning|polish|menus|region|reach|grove|mission-layout|completion-viewport)\.spec/,
      grep: /Factory notebook|coaching |child menu split words|phone planning and whole words|win titles clear both top controls|mission card row lines|plan visibility|Home, island|edit a plan|long narration|map, briefing, player, hints and results pass axe|pseudo-English map, level editor and discovery card fit without clipped text|world preview, ordered playback|reading budget|menu viewport matrix|missions at 360x640 extra/,
    },
    {
      name: 'stateful',
      workers: 1,
      fullyParallel: false,
      testMatch: /session-update\.spec/,
    },
  ],
  use: {
    baseURL: origin,
    browserName: 'chromium',
    viewport: { width: 360, height: 740 },
  },
  webServer: [
    {
      command: 'node scripts/serve-static.mjs',
      url: origin,
    },
    {
      command:
        'pnpm exec vite --bypass-lock --host 127.0.0.1 --port 5179 --strictPort',
      url: 'http://127.0.0.1:5179/',
    },
  ],
});
