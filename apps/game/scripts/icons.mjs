import { readFile, writeFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import { URL, fileURLToPath } from 'node:url';
import { build } from 'vite';
import { chromium } from '@playwright/test';
const result = await build({
  configFile: false,
  build: {
    write: false,
    lib: {
      entry: fileURLToPath(new URL('../src/world/Face.ts', import.meta.url)),
      formats: ['es'],
    },
  },
});
const chunk = (Array.isArray(result) ? result[0] : result).output.find(
  (file) => file.type === 'chunk',
);
if (!chunk) throw Error('Missing Bolt portrait renderer.');
const js = chunk.code;
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.addStyleTag({
    content: await readFile(
      new URL('../../../packages/ui/src/tokens.css', import.meta.url),
      'utf8',
    ),
  });
  for (const size of [192, 512]) {
    const png = await page.evaluate(
      async ({ js, size }) => {
        const { drawFace } = await import(
          'data:text/javascript,' + encodeURIComponent(js)
        );
        const canvas = globalThis.document.createElement('canvas');
        globalThis.document.body.append(canvas);
        canvas.width = canvas.height = size;
        drawFace(canvas, 'proud', false);
        return canvas.toDataURL().split(',')[1];
      },
      { js, size },
    );
    await writeFile(
      new URL('../public/bolt-' + size + '.png', import.meta.url),
      Buffer.from(png, 'base64'),
    );
  }
} finally {
  await browser.close();
}
