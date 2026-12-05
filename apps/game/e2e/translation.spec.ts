import { test, expect } from '@playwright/test';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
test('CSV importer preserves named parameters and rejects an invalid translation before writing', async () => {
  const tmp = await mkdtemp(join(tmpdir(), 'codeforge-translation-'));
  try {
    const sample = join(tmp, 'sample.csv'),
      master = resolve('../../docs/translation/en.csv'),
      script = resolve('../../tooling/translations.py');
    const prepare = (valid: boolean) =>
      execFileSync('python3', [
        '-c',
        `import csv,sys
with open(sys.argv[1],newline="") as source:
 rows=csv.DictReader(source)
 row=next(r for r in rows if r["placeholders"]=="robot")
 row["translation"]="Test {robot}" if sys.argv[3]=="yes" else "Test {name}"
 with open(sys.argv[2],"w",newline="") as output:
  w=csv.DictWriter(output,fieldnames=rows.fieldnames);w.writeheader();w.writerow(row)`,
        master,
        sample,
        valid ? 'yes' : 'no',
      ]);
    prepare(true);
    execFileSync('python3', [script, 'import', 'xh', sample, '--output', tmp]);
    const target = join(tmp, 'locales/xh.json'),
      ok = await readFile(target, 'utf8');
    expect(Object.values(JSON.parse(ok) as Record<string, string>)).toEqual([
      'Test {robot}',
    ]);
    prepare(false);
    const bad = spawnSync(
      'python3',
      [script, 'import', 'xh', sample, '--output', tmp],
      { encoding: 'utf8' },
    );
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('Placeholder mismatch');
    expect(await readFile(target, 'utf8')).toBe(ok);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});
