import { defineConfig } from '@playwright/test';
const origin = 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: './e2e',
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
