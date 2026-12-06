import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
const origin = 'http://127.0.0.1:4193';
export default defineConfig({
  testDir: '.',
  workers: 1,
  timeout: 120000,
  outputDir: '../.turbo/toy-results',
  use: {
    baseURL: origin,
    browserName: 'chromium',
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command:
      'pnpm exec vite preview --bypass-lock --host 127.0.0.1 --port 4193 --strictPort --outDir .turbo/toy-review',
    url: origin,
    cwd: fileURLToPath(new URL('../', import.meta.url)),
  },
});
