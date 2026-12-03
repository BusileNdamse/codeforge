import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export function packageTests(name: string, configUrl: string) {
  const needsCoverage = ['engine', 'lang', 'learning'].includes(name);
  return defineConfig({
    root: fileURLToPath(new URL('.', configUrl)),
    test: {
      name,
      include: ['test/**/*.test.{ts,tsx}'],
      environment: 'node',
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        reporter: ['text', 'json-summary'],
        thresholds: {
          ...(needsCoverage && { lines: 90 }),
          ...((name === 'engine' || name === 'lang') && { branches: 90 }),
        },
      },
    },
  });
}
