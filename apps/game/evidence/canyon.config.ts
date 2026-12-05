import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { env } from 'node:process';
const origin = 'http://127.0.0.1:4186';
export default defineConfig({
  testDir: '.',
  workers: 1,
  timeout: 120000,
  outputDir: '../.turbo/canyon-evidence-results',
  use: { baseURL: origin, browserName: 'chromium' },
  webServer: {
    command:
      'pnpm exec vite preview --bypass-lock --host 127.0.0.1 --strictPort --port 4186 --outDir ' +
      (env.CODEFORGE_PERF ? '.turbo/benchmark' : '.turbo/canyon-review'),
    url: origin,
    cwd: fileURLToPath(new URL('../', import.meta.url)),
  },
});
