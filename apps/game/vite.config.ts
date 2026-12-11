import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
function offlineShell(): Plugin {
  return {
    name: 'codeforge-offline-shell',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const worker = bundle['sw.js'];
        if (worker?.type !== 'chunk')
          throw new Error('Missing service worker entry.');
        const hash = createHash('sha256');
        const files = readdirSync(new URL('./public/', import.meta.url))
          .filter((name) => name !== '_headers')
          .sort();
        for (const name of files)
          hash
            .update(name)
            .update(readFileSync(new URL('./public/' + name, import.meta.url)));
        for (const [name, file] of Object.entries(bundle).sort(([a], [b]) =>
          a.localeCompare(b),
        )) {
          hash
            .update(name)
            .update(file.type === 'chunk' ? file.code : file.source);
          if (name !== 'sw.js') files.push(name);
        }
        worker.code = worker.code
          .replace('__BUILD_HASH__', hash.digest('hex').slice(0, 16))
          .replace('__BUILD_FILES__', files.join('|'));
      },
    },
  };
}
// Android WebView follows its Chromium engine. Keep these floors aligned with root browserslist.
const targets = ['chrome80', 'safari14', 'ios14'];
export default defineConfig(({ mode, command }) => ({
  define: {
    'import.meta.env.VITE_FACTORY_PREVIEW': JSON.stringify(
      command === 'serve' || mode === 'test' || mode === 'factory-preview',
    ),
    'import.meta.env.VITE_BUILD': JSON.stringify({
      version: (
        JSON.parse(
          readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
        ) as { version: string }
      ).version,
      sha: (
        process.env.CF_PAGES_COMMIT_SHA ??
        execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' })
      )
        .trim()
        .slice(0, 8),
      date: new Date().toISOString(),
    }),
    ...(mode === 'benchmark' && { 'import.meta.env.DEV': 'true' }),
  },
  base: './',
  server: {
    watch: {
      ignored: [
        '**/.turbo/**',
        '**/test-results/**',
        '**/playwright-report/**',
      ],
    },
  },
  oxc: { target: targets },
  optimizeDeps: { rolldownOptions: { transform: { target: targets } } },
  plugins: [react(), offlineShell()],
  build: {
    target: targets,
    cssTarget: targets,
    rolldownOptions: {
      input: {
        game: 'index.html',
        sw: 'worker/sw.ts',
        ...(mode === 'toy-review' && { mission: 'e2e/fixtures/mission.html' }),
      },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js',
      },
    },
  },
}));
