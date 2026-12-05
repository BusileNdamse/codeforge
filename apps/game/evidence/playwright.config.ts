import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { env } from 'node:process';
import base from '../playwright.config';
export default defineConfig({
  ...base,
  projects: [{}],
  testDir: '.',
  webServer: [
    {
      command:
        'pnpm exec vite --bypass-lock --host 127.0.0.1 --port 5179 --strictPort',
      url: 'http://127.0.0.1:5179/',
      cwd: fileURLToPath(new URL('../', import.meta.url)),
    },
    {
      command:
        'pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort' +
        (env.CODEFORGE_PERF ? ' --outDir .turbo/benchmark' : ''),
      url: 'http://127.0.0.1:4173',
      cwd: fileURLToPath(new URL('../', import.meta.url)),
    },
  ],
  workers: 1,
  timeout: 120000,
});
