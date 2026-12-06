import { createServer as http } from 'node:http';
import { createServer as https } from 'node:https';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { URL, fileURLToPath } from 'node:url';
import { resolve, extname, join, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import process from 'node:process';
const root = resolve(
    process.argv[2] ?? fileURLToPath(new URL('../dist', import.meta.url)),
  ),
  port = Number(process.argv[3] ?? 4173);
// Playwright serves the pinned fonts on the app origin under its production CSP.
const testFonts = fileURLToPath(new URL('../e2e/fonts/', import.meta.url));
const rules = [];
for (const line of readFileSync(join(root, '_headers'), 'utf8').split('\n')) {
  if (line.startsWith('/')) rules.push({ path: line.trim(), headers: {} });
  else if (line.trim()) {
    const i = line.indexOf(':');
    rules.at(-1).headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
}
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
async function serve(req, res) {
  const path = new URL(req.url, 'http://localhost').pathname,
    font =
      /^\/e2e\/fonts\/(layout\.css|DejaVuSans(?:Mono)?(?:-Bold)?\.(?:ttf|woff2))$/.exec(
        path,
      ),
    file = font
      ? join(testFonts, font[1])
      : resolve(root, '.' + (path === '/' ? '/index.html' : path));
  if (
    (!font && !file.startsWith(root + sep)) ||
    !['GET', 'HEAD'].includes(req.method) ||
    !types[extname(file)]
  ) {
    res.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(file);
    for (const rule of rules) {
      if (
        rule.path.endsWith('*')
          ? path.startsWith(rule.path.slice(0, -1))
          : path === rule.path
      ) {
        for (const [name, value] of Object.entries(rule.headers))
          res.setHeader(name, value);
      }
    }
    res.setHeader('Content-Type', types[extname(file)]);
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    res.writeHead(404).end();
  }
}
const dir = mkdtempSync(join(tmpdir(), 'codeforge-tls-'));
try {
  const key = join(dir, 'key.pem'),
    cert = join(dir, 'cert.pem');
  execFileSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-days',
      '1',
      '-subj',
      '/CN=localhost',
      '-keyout',
      key,
      '-out',
      cert,
    ],
    { stdio: 'ignore' },
  );
  https({ key: readFileSync(key), cert: readFileSync(cert) }, serve).listen(
    port + 1,
    '127.0.0.1',
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
http(serve).listen(port, '127.0.0.1');
