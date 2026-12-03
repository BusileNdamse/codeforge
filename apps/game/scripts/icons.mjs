import { readFile, writeFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import ts from 'typescript';
import { chromium } from '@playwright/test';
const source = await readFile(
  new URL('../src/world/bolt.ts', import.meta.url),
  'utf8',
);
const js = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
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
        const { drawPortrait } = await import(
          'data:text/javascript,' + encodeURIComponent(js)
        );
        const canvas = globalThis.document.createElement('canvas');
        globalThis.document.body.append(canvas);
        canvas.width = canvas.height = size;
        drawPortrait(canvas, true);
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
