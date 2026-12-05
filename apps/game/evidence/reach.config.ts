import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import base from '../playwright.config';
export default defineConfig({
  ...base,
  use: { ...base.use, baseURL: 'http://127.0.0.1:4189' },
  testDir: '../e2e',
  testMatch: /reach\.spec\.ts$/,
  workers: 2,
  outputDir: '../.turbo/reach-evidence-results',
  projects: [
    {
      name: 'phone',
      use: { viewport: { width: 390, height: 844 } },
    },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    {
      command: 'node scripts/serve-static.mjs .turbo/reach-review 4189',
      url: 'http://127.0.0.1:4189',
      cwd: fileURLToPath(new URL('../', import.meta.url)),
    },
  ],
});
