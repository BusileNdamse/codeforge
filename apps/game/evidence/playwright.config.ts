import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import base from '../playwright.config';
export default defineConfig({
  ...base,
  testDir: '.',
  webServer: {
    command: 'pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    cwd: fileURLToPath(new URL('../', import.meta.url)),
  },
  workers: 1,
  timeout: 120000,
});
