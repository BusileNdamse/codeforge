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

test('importing each priority recalculates coverage independently', async () => {
  const tmp = await mkdtemp(join(tmpdir(), 'codeforge-priorities-'));
  try {
    const csvFile = join(tmp, 'sample.csv');
    for (const priority of ['P1', 'P2', 'P3'] as const) {
      execFileSync('python3', [
        '-c',
        `import csv,sys
with open(sys.argv[1],newline="") as source, open(sys.argv[2],"w",newline="") as target:
 reader=csv.DictReader(source)
 writer=csv.DictWriter(target,fieldnames=reader.fieldnames)
 writer.writeheader()
 writer.writerows(row for row in reader if row["priority"]==sys.argv[3])`,
        resolve('../../docs/translation/en.csv'),
        csvFile,
        priority,
      ]);
      execFileSync('python3', [
        resolve('../../tooling/translations.py'),
        'import',
        'af',
        csvFile,
        '--output',
        tmp,
      ]);
      const scores = JSON.parse(
        await readFile(join(tmp, 'coverage.json'), 'utf8'),
      ) as Record<
        'af' | 'xh',
        Record<'P1' | 'P2' | 'P3' | 'Canyon' | 'Grove', number>
      >;
      expect(scores.af).toEqual({
        P1: 100,
        P2: priority === 'P1' ? 0 : 100,
        Canyon: priority === 'P1' ? 0 : 100,
        Grove: priority === 'P1' ? 0 : 100,
        P3: priority === 'P3' ? 100 : 0,
      });
      expect(scores.xh).toEqual({ P1: 0, P2: 0, P3: 0, Canyon: 0, Grove: 0 });
    }
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});
