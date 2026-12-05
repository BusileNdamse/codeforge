import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import base from '../playwright.config';
export default defineConfig({
  ...base,
  use: { ...base.use, baseURL: 'http://127.0.0.1:4188' },
  testDir: '../e2e',
  testMatch: /(learning|fix-it)\.spec\.ts$/,
  workers: 2,
  outputDir: '../.turbo/learning-evidence-results',
  projects: [
    {
      name: 'phone',
      use: { viewport: { width: 390, height: 844 }, video: 'on' },
    },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    {
      command: 'node scripts/serve-static.mjs .turbo/learning-review 4188',
      url: 'http://127.0.0.1:4188',
      cwd: fileURLToPath(new URL('../', import.meta.url)),
    },
  ],
});
