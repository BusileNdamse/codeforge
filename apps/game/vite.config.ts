import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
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
        const files = readdirSync(new URL('./public/', import.meta.url)).sort();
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
export default defineConfig(({ mode }) => ({
  ...(mode === 'benchmark' && { define: { 'import.meta.env.DEV': 'true' } }),
  base: './',
  plugins: [react(), offlineShell()],
  build: {
    rolldownOptions: {
      input: { game: 'index.html', sw: 'worker/sw.ts' },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js',
      },
    },
  },
}));
