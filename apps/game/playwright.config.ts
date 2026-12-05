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
      testMatch: /(?:region|reach|grove)\.spec/,
      grep: /map, briefing, player, hints and results pass axe|pseudo-English map, level editor and discovery card fit without clipped text|world preview, ordered playback/,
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
      command:
        'pnpm exec vite build --mode preview --outDir .turbo/grove-preview && pnpm exec vite preview --outDir .turbo/grove-preview --host 127.0.0.1 --port 5180 --strictPort',
      url: 'http://127.0.0.1:5180/',
    },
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
