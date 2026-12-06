import { playerTile } from './region-support';
import { enterMission } from './enter-mission';
import { gate } from './playtest-support';
import { wideFont } from './reach-support';
import { readFile } from 'node:fs/promises';
import { freshLearning } from '../src/save/learning';
import { expect, test } from '@playwright/test';
import { awakeningLab, bugInstructions } from '@codeforge/content';
import { practicePuzzles } from '@codeforge/content/practice';
import { fromSource, entries, unrolledSize } from '@codeforge/blocks';
import { seedLab, bay } from './save-support';
import { seedCanyon, island, canyonStop } from './canyon-support';
import {
  button,
  brief,
  start,
  openMap,
  mapAction,
  solve,
  createPlayer,
  discoveriesBeforeReward,
} from './region-support';
import { auditLearning } from './learning-support';
import {
  capture,
  fakeVoice,
  seedFieldNotes,
  mastery,
  utterances,
  noTextOverflow,
} from './reach-support';
import { holdClock } from './playback-support';
import { env } from 'node:process';

test.beforeEach(async ({ page }, info) => {
  if (info.project.name === 'wide-font' || env.CODEFORGE_WIDE_FONT)
    await wideFont(page);
});
test.beforeEach(async ({ page }) => {
  if (page.viewportSize()?.width === 360)
    await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const [id, kind] of [
  ['lab-06', 'wrong'],
  ['lab-09', 'missing'],
  ['lab-12', 'extra'],
  ['can-05', 'count'],
  ['can-08', 'placement'],
  ['can-11', 'count'],
] as const) {
  test(
    id +
      ' shows its debugging instruction in the scene and after an untouched run',
    async ({ page }) => {
      await page.clock.install();
      if (id.startsWith('lab')) {
        await seedLab(page);
        await brief(page, Number(id.slice(4)) - 1);
        await holdClock(page);
        await start(page);
      } else {
        await seedCanyon(page, 13);
        await island(page);
        await button(page, 'Skip journey').click();
        await holdClock(page);
        await canyonStop(page, Number(id.slice(4)) - 1);
      }
      await expect(page.locator('.glitch-scene')).toContainText(
        bugInstructions[kind],
      );
      await button(page, 'Skip Glitch').click();
      await page.clock.resume();
      await button(page, 'GO').click();
      await expect(page.locator('.world-view')).toHaveAttribute(
        'data-outcome',
        /incomplete|world_failure/,
      );
      await expect(page.locator('.board-toast')).toContainText('Not yet:');
      await button(page, 'Try again').click();
      await expect(page.locator('.bolt-speech')).toContainText(
        bugInstructions[kind],
      );
      await expect(page.locator('.hint-pulse')).toHaveCount(0);
      await capture(page, 'hint-' + id);
      await auditLearning(page);
    },
  );
}
test('watching twice then repairing preserves three stars and produces a correct mastery observation', async ({
  page,
}) => {
  test.setTimeout(65000);
  await fakeVoice(page);
  await seedLab(page, ['lab-04', 'lab-05', 'lab-06']);
  for (const i of [3, 4]) {
    await brief(page, i);
    await start(page);
    await solve(page, i);
    await button(page, 'Map').click();
  }
  await brief(page, 5);
  await start(page);
  await button(page, 'Skip Glitch').click();
  for (let i = 0; i < 2; i++) {
    await button(page, 'GO').click();
    await expect(page.locator('.world-view')).toHaveAttribute(
      'data-outcome',
      'world_failure',
    );
    await expect(page.locator('.hint-pulse')).toHaveCount(0);
    await expect(button(page, 'Try an easier one')).toHaveCount(0);
  }
  await button(page, 'Select turn right').click();
  await button(page, 'Swap').click();
  await page
    .getByRole('region', { name: 'Swap for...' })
    .getByRole('button', { name: 'turn left', exact: true })
    .click();
  await button(page, 'GO').click();
  await discoveriesBeforeReward(page);
  await expect(page.getByRole('group', { name: '3 of 3 stars' })).toBeVisible();
  const values = (await mastery(page))[0]!.data.values;
  expect(values.turn.observations).toBe(3);
  expect(values.turn.probability).toBeCloseTo(0.97735, 5);
  for (const tag of ['debug.find', 'debug.fix'] as const)
    expect(values[tag].probability).toBeCloseTo(0.6);
  for (const p of practicePuzzles.filter(
    (p) => p.kind === 'review' && p.features.includes('for'),
  )) {
    let id = 0;
    const parsed = fromSource(p.referenceSolution, () => String(++id));
    expect('doc' in parsed).toBe(true);
    if ('doc' in parsed) {
      const size = entries(parsed.doc).length;
      expect(p.blockLimit).toBe(
        size + Number(size + 1 < unrolledSize(parsed.doc)),
      );
    }
  }
});
test('installed local voice reads after chirps, stays quiet during runs and replays a card on demand', async ({
  page,
}) => {
  await fakeVoice(page);
  await page.clock.install();
  await seedLab(page);
  await mapAction(page, 'Settings');
  await expect(page.getByLabel('Read aloud')).toBeChecked();
  await page.locator('summary').filter({ hasText: 'Language' }).click();
  await expect(
    page.getByRole('group', { name: 'Language' }).getByRole('button'),
  ).toHaveText(
    env.CODEFORGE_REACH_EVIDENCE ? ['English', 'Pseudo-English'] : ['English'],
  );
  await capture(page, 'settings');
  await auditLearning(page);
  await button(page, 'Map').click();
  await holdClock(page);
  const before = (await utterances(page)).length;
  await brief(page, 2);
  await page.clock.runFor(180);
  await start(page);
  await page.clock.runFor(549);
  expect((await utterances(page)).length).toBe(before);
  await page.clock.runFor(1);
  expect((await utterances(page)).at(-1)).toMatchObject({
    rate: 0.9,
    lang: 'en-ZA',
    text: 'Walk to the ring. Wave there.',
  });
  await capture(page, 'speaker-bubble');
  await button(page, 'Add move').click();
  await button(page, 'GO').click();
  await page.clock.runFor(3000);
  expect((await utterances(page)).some((u) => u.playing)).toBe(false);
  await page.clock.resume();
  await button(page, 'Map').click();
  await bay(page);
  await button(page, 'Real robots').click();
  await button(page, 'Mars rover').click();
  await expect(page.locator('.discovery')).toBeVisible();
  const previous = (await utterances(page)).length;
  await page.clock.runFor(650);
  expect((await utterances(page)).length).toBe(previous);
  await button(page, 'Read aloud').click();
  await expect
    .poll(async () => (await utterances(page)).at(-1)?.text)
    .toContain('Mars rover');
  await capture(page, 'speaker-card');
  await auditLearning(page);
});
test('reading preferences belong to each profile and survive reload', async ({
  page,
}) => {
  await fakeVoice(page);
  await openMap(page);
  await mapAction(page, 'Settings');
  await page.getByLabel('Read aloud').click();
  await expect(page.getByLabel('Read aloud')).not.toBeChecked();
  await page.locator('button[data-choice="large"]').click();
  await button(page, 'Map').click();
  await mapAction(page, 'Switch player');
  await createPlayer(page, 'Moon Otter');
  await mapAction(page, 'Settings');
  await expect(page.getByLabel('Read aloud')).toBeChecked();
  await expect(page.locator('button[data-choice="normal"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.reload();
  await button(page, 'Play').click();
  await button(page, 'Switch player').click();
  await playerTile(page, 'Bright Fox').click();
  await button(page, 'Forge Lab').click();
  await mapAction(page, 'Settings');
  await expect(page.getByLabel('Read aloud')).not.toBeChecked();
  await expect(page.locator('button[data-choice="large"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
test('devices without speech show the voice explanation once and hide replay buttons', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'speechSynthesis', {
      value: undefined,
      configurable: true,
    }),
  );
  await openMap(page);
  await mapAction(page, 'Settings');
  await expect(
    page.getByText(
      'No installed reading voice is available for this language.',
    ),
  ).toHaveCount(1);
  await expect(page.getByRole('switch', { name: 'Read aloud' })).toBeDisabled();
  await button(page, 'Map').click();
  await brief(page, 0);
  await start(page);
  await expect(button(page, 'Read aloud')).toHaveCount(0);
});
test('renaming reaches the greeting, learned card and certificate and can be restored', async ({
  page,
}) => {
  await fakeVoice(page);
  const notes = freshLearning().mastery;
  notes.learned.push('turn');
  await seedLab(page);
  await seedFieldNotes(page, notes, awakeningLab[12]!.referenceSolution);
  await page.reload();
  await button(page, 'Play').click();
  await button(page, 'Forge Lab').click();
  await bay(page);
  await button(page, 'Rename').click();
  await page.getByLabel('Robot name').fill('42');
  await button(page, 'Save name').click();
  await expect(page.getByRole('alert')).toContainText('1 to 12 letters');
  await page.getByLabel('Robot name').fill('Nova');
  await capture(page, 'rename');
  await auditLearning(page);
  await button(page, 'Save name').click();
  await expect(page.getByRole('heading', { name: 'Nova’s bay' })).toBeVisible();
  await button(page, 'Skills').click();
  await page.locator('summary').filter({ hasText: 'Learned skills' }).click();
  await expect(page.locator('.learned-cards article')).toContainText(
    'A turn changes which way Nova faces before the next move.',
  );
  await button(page, 'Map').click();
  await mapAction(page, 'Story');
  await button(page, 'Continue').click();
  await expect(page.locator('.opening')).toHaveAttribute('data-scene', '2');
  await button(page, 'Continue').click();
  await button(page, 'Wake Nova').click();
  await expect(page.locator('.opening')).toHaveAttribute('data-scene', '4');
  await button(page, 'Continue').click();
  await expect(page.locator('.narration h1')).toContainText("I'm Nova.");
  await capture(page, 'named-greeting');
  await button(page, 'Skip').click();
  await button(page, 'Forge Lab').click();
  await mapAction(page, 'Nova’s brain');
  await button(page, 'Notes').click();
  const download = page.waitForEvent('download');
  await button(page, 'Lab code').click();
  const python = await readFile(await (await download).path(), 'utf8');
  expect(python).toContain('# Nova’s adventure');
  expect(python).toContain(awakeningLab[12]!.referenceSolution);
  await button(page, 'Certificate').click();
  await expect(
    page.getByRole('img', { name: /Robot companion: Nova/ }),
  ).toBeVisible();
  await auditLearning(page);
  await page.reload();
  await button(page, 'Play').click();
  await mapAction(page, 'Nova’s bay');
  await expect(page.getByRole('img', { name: 'Motor Core' })).toHaveAttribute(
    'title',
    'Lets Nova move, turn, lift, drop and wave.',
  );
  await button(page, 'Rename').click();
  await button(page, 'Restore default name').click();
  await expect(page.getByRole('heading', { name: 'Bolt’s bay' })).toBeVisible();
});
for (const canyon of [false, true])
  test(
    'extra large easy-read preserves the playable area in ' +
      (canyon ? 'can-boss' : 'lab-boss'),
    async ({ page }) => {
      if (canyon) await seedCanyon(page, 12);
      else await seedLab(page);
      await mapAction(page, 'Settings');
      await page.locator('button[data-choice="extra"]').click();
      await page.getByLabel('Easy-read').click();
      await expect(page.getByLabel('Easy-read')).toBeChecked();
      await button(page, 'Map').click();
      if (canyon) {
        await island(page);
        await button(page, 'Skip journey').click();
        await canyonStop(page, 12);
      } else {
        await brief(page, 12);
        await start(page);
      }
      for (let i = 0; i < 3; i++) await button(page, 'Add move').click();
      await expect(page.locator('html')).toHaveAttribute(
        'data-text-size',
        'extra',
      );
      await expect(page.locator('html')).toHaveAttribute(
        'data-easy-read',
        'true',
      );
      for (const element of [
        page.locator('.world-view canvas'),
        page.locator('.palette'),
        ...(await page.locator('[data-row]').all()),
        button(page, 'GO'),
      ])
        await expect(element).toBeInViewport({ ratio: 1 });
      await capture(page, 'easy-' + (canyon ? 'can-boss' : 'lab-boss'));
      await auditLearning(page);
    },
  );
test('pseudo-English map, level editor and discovery card fit without clipped text', async ({
  page,
}) => {
  await fakeVoice(page);
  const url = env.CODEFORGE_REACH_EVIDENCE ? './' : 'http://127.0.0.1:5179/';
  await openMap(page, url);
  await mapAction(page, 'Settings');
  await page.locator('summary').filter({ hasText: 'Language' }).click();
  await page
    .getByRole('button', { name: 'Pseudo-English', exact: true })
    .click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-XA');
  await page.locator('[data-destination=map]').click();
  await noTextOverflow(page);
  await page.locator('.atlas-dock button').last().click();
  await page.locator('[data-destination="grown"]').click();
  const form = page.locator('.playtest form'),
    numbers = (await form.innerText()).match(/(\d+) × (\d+)/)!;
  await form
    .locator('input')
    .fill(String(Number(numbers[1]) * Number(numbers[2])));
  await form.locator('button').click();
  await expect(page.locator('.playtest table').first()).toBeVisible();
  await noTextOverflow(page);
  await auditLearning(page);
  await page.locator('.playtest [data-destination="map"]').click();
  for (let i = 0; i < 3; i++) {
    await page
      .locator('[data-level="' + awakeningLab[i]!.id + '"] button')
      .click();
    await enterMission(page);
    if (i < 2) {
      for (let j = 0; j < i + 1; j++)
        await page.locator('.instant-command').click();
      await page.locator('.success-overlay .go').click();
      await page.locator('.mission-card header button').click();
    } else {
      const palette = page.locator('.palette button');
      for (let j = 0; j < 3; j++) await palette.first().click();
      await palette.last().click();
      await expect(page.locator('.palette code').first()).toHaveText('move()');
      await noTextOverflow(page);
      await capture(page, 'pseudo-player');
      await auditLearning(page);
      await page.locator('.go-command').click();
      await expect(page.locator('.discovery')).toBeVisible({ timeout: 15000 });
      await noTextOverflow(page);
      await capture(page, 'pseudo-card');
      await auditLearning(page);
    }
  }
});

test('a late local voice enables reading and a remote-only list keeps reading disabled', async ({
  page,
}) => {
  await fakeVoice(page);
  await openMap(page);
  await page.evaluate(() => {
    Object.defineProperty(speechSynthesis, 'getVoices', {
      configurable: true,
      value: () => [
        { lang: 'en-ZA', localService: false },
        { lang: 'af-ZA', localService: true },
      ],
    });
    speechSynthesis.dispatchEvent(new Event('voiceschanged'));
  });
  await mapAction(page, 'Settings');
  await expect(page.getByLabel('Read aloud')).toBeDisabled();
  await page.evaluate(() => {
    Object.defineProperty(speechSynthesis, 'getVoices', {
      value: () => [{ lang: 'en-ZA', localService: true }],
    });
    speechSynthesis.dispatchEvent(new Event('voiceschanged'));
  });
  await expect(page.getByLabel('Read aloud')).toBeChecked();
  await page.getByLabel('Read aloud').click();
  await expect(page.getByLabel('Read aloud')).not.toBeChecked();
  await button(page, 'Map').click();
  await brief(page, 0);
  await start(page);
  await expect(button(page, 'Read aloud')).toHaveCount(0);
  await page.clock.install();
  await page.clock.runFor(1000);
  expect(await utterances(page)).toEqual([]);
});

test('Settings switches work from the keyboard and the device report includes local and remote voices', async ({
  page,
}) => {
  await fakeVoice(page);
  await openMap(page);
  await mapAction(page, 'Settings');
  for (const [name, initial] of [
    ['Read aloud', true],
    ['Easy-read', false],
    ['Sound', true],
  ] as const) {
    const toggle = page.getByRole('switch', { name, exact: true });
    expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await expect(toggle).toContainText(initial ? 'On' : 'Off');
    await toggle.focus();
    await toggle.press('Space');
    await expect(toggle).toHaveAttribute('aria-checked', String(!initial));
    await expect(toggle).toContainText(initial ? 'Off' : 'On');
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-checked', String(initial));
  }
  await page.locator('summary').filter({ hasText: 'Device check' }).click();
  await expect(page.locator('.voice-list')).toContainText(
    'Network English · en · Remote',
  );
  await expect(page.locator('.voice-list')).toContainText(
    'Device Afrikaans · af · Local',
  );
  await button(page, 'Map').click();
  await mapAction(page, 'Grown-up area');
  await gate(page);
  await expect(
    page.getByText('English · P1 100% · P2 100% · P3 100%'),
  ).toBeVisible();
  await button(page, 'Device check').click();
  await expect(page.getByLabel('Device report')).toHaveValue(
    /Device English · en-ZA · Local/,
  );
  await expect(page.getByLabel('Device report')).toHaveValue(
    /Network English · en · Remote/,
  );
});
