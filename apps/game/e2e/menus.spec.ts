import { checkControlLabels, missingControlLabels } from './control-labels';
import { playerTile } from './region-support';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { brief, button, openMap, solve } from './region-support';
import { seedLab } from './save-support';
import { managePlayers, gate, quiz } from './playtest-support';
import { fakeVoice, layoutFonts, noTextOverflow } from './reach-support';
import { visitMaps } from './menu-tour';
import { checkMenuWordMatrix, visibleWords } from './menu-words';

test.beforeEach(async ({ page }, info) => {
  if (process.env.CODEFORGE_THROTTLE_CPU === '1') {
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await layoutFonts(page, info.project.name === 'wide-font');
});
test('map and player reading budget, mission names and keyboard order', async ({
  page,
}) => {
  test.setTimeout(65000);
  await page.setViewportSize({ width: 390, height: 844 });
  await visitMaps(page, async (place) => {
    await expect(page.locator('.atlas-' + place + ' h1')).toBeVisible();
    expect(
      (await visibleWords(page, [], false, true)).length,
    ).toBeLessThanOrEqual(10);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await checkControlLabels(page);
    const next = page.locator('[data-next=true]');
    if (await next.count()) await expect(next).toBeInViewport({ ratio: 1 });
    const stops = page.locator('[data-level] button');
    if (place !== 'sky') {
      await expect(stops).toHaveCount(13);
      await stops.first().focus();
      for (let i = 0; i < 13; i++) {
        await expect(stops.nth(i)).toBeFocused();
        await expect(stops.nth(i)).toHaveAccessibleName(
          new RegExp(
            '^Mission ' + (i + 1) + ': .+\\. (Next|Locked|Repaired|Open)\\.$',
          ),
        );
        if (i < 12) await page.keyboard.press('Tab');
      }
    }
  });
  await button(page, 'Switch player').click();
  await expect(playerTile(page, 'Bright Fox')).toBeVisible();
  expect(
    (await visibleWords(page, ['Bright Fox'], false, true)).length,
  ).toBeLessThanOrEqual(4);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
for (const size of ['normal', 'extra'])
  test('menu viewport matrix ' + size, async ({ page }) => {
    test.setTimeout(65000);
    await visitMaps(
      page,
      async (place) => {
        await expect(page.locator('.atlas-' + place)).toBeVisible();
        for (const [width, height] of [
          [360, 640],
          [390, 844],
          [640, 360],
          [844, 390],
          [1280, 800],
          [800, 1280],
        ] as const) {
          await page.setViewportSize({ width, height });
          await noTextOverflow(page);
          const controls = page.locator(
            '.atlas-head button,.atlas-bank button,.map-primary,.atlas-dock button',
          );
          for (const control of await controls.all())
            await expect(control).toBeInViewport({ ratio: 1 });
          const undersized = await page
            .locator('.atlas button')
            .evaluateAll((nodes) =>
              nodes
                .filter((n) => {
                  const r = n.getBoundingClientRect();
                  return r.width < 48 || r.height < 48;
                })
                .map((n) => n.outerHTML.slice(0, 120)),
            );
          expect(undersized).toEqual([]);
        }
      },
      size,
    );
  });
test('paint preview, age-gated rename and saved avatar follow the selected player', async ({
  page,
}) => {
  await page.goto('./');
  await button(page, 'Play').click();
  await button(page, 'New player').click();
  const pixels = () =>
    page
      .locator('.paint-preview canvas,.profile-tile canvas')
      .evaluate((n) => (n as HTMLCanvasElement).toDataURL());
  const blue = await pixels();
  await page.getByRole('radio', { name: 'Orange' }).check();
  await expect.poll(pixels).not.toBe(blue);
  const orange = await pixels();
  await button(page, 'Bright Fox').click();
  await button(page, 'Create player').click();
  await button(page, 'Skip').click();
  await button(page, 'Forge Lab').click();
  await button(page, 'Switch player').click();
  await expect.poll(pixels).toBe(orange);
  await expect(page.getByRole('button', { name: /delete/i })).toHaveCount(0);
  await managePlayers(page);
  await page.getByLabel('Rename player').fill('Amber Fox');
  await button(page, 'Save nickname').click();
  await expect(
    page.getByRole('button', { name: 'Hold to delete Amber Fox' }),
  ).toBeVisible();
  await button(page, 'Switch player').click();
  await playerTile(page, 'Amber Fox').click();
  await openMap(page);
  await button(page, 'Switch player').click();
  await expect(playerTile(page, 'Amber Fox')).toBeVisible();
  await expect.poll(pixels).toBe(orange);
});

test('child screen reading budget and accessible picture controls', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  const check = async (cap: number, selector: string, omitItems = false) => {
    await expect(page.locator(selector).first()).toBeVisible();
    await checkControlLabels(page);
    const words = await visibleWords(page, ['Bright Fox'], omitItems, true);
    expect(words.length, words.join(' ')).toBeLessThanOrEqual(cap);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    for (const [width, height] of [
      [360, 640],
      [390, 844],
      [844, 390],
      [1280, 800],
    ] as const) {
      await page.setViewportSize({ width, height });
      await noTextOverflow(page);
    }
    await page.setViewportSize({ width: 390, height: 844 });
  };
  const heightOfBolt = async (selector: string) =>
    page.locator(selector).evaluate((node) => {
      const canvas = node as HTMLCanvasElement;
      const ink = canvas
        .getContext('2d')!
        .getImageData(0, 0, canvas.width, canvas.height).data;
      let top = canvas.height,
        bottom = -1;
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          if (ink[(y * canvas.width + x) * 4 + 3]! > 127) {
            top = Math.min(top, y);
            bottom = y;
            break;
          }
        }
      }
      return (
        ((bottom - top + 1) * canvas.getBoundingClientRect().height) /
        canvas.height
      );
    });
  await page.goto('./');
  await check(6, '.launch-play');
  await openMap(page);
  await button(page, 'Switch player').click();
  await check(4, '.profile-tile');
  expect(await heightOfBolt('.profile-tile canvas')).toBeGreaterThanOrEqual(96);
  await playerTile(page, 'Bright Fox').click();
  await page.locator('.atlas-dock button').first().click();
  await check(10, '.turntable', true);
  expect(await heightOfBolt('.turntable canvas')).toBeGreaterThanOrEqual(180);
  for (const tab of ['Hats', 'Gadgets']) {
    await button(page, tab).click();
    await check(10, '.wares', true);
  }
  await button(page, 'Skills').click();
  await check(10, '.skill-meters');
  await expect(page.getByRole('meter')).toHaveCount(5);
  await page.getByRole('button', { name: /^Moving/ }).click();
  await expect(page.locator('.skill-meters small')).toContainText(
    'A list of instructions is called a program.',
  );
  await button(page, 'Bolt’s brain').click();
  await check(10, '.neural-board');
  await button(page, 'Notes').click();
  await check(15, '.scrapbook');
  await button(page, 'Brain').click();
  await button(page, 'Bolt').click();
  await button(page, 'Sky map').click();
  await button(page, 'Settings').click();
  await check(14, '.pref-tiles');
  await button(page, 'Feedback').click();
  await check(12, '.feedback-faces');
});

test('title padlock opens the selected player’s grown-up report behind the multiplication gate', async ({
  page,
}) => {
  await openMap(page);
  await page.goto('./');
  await button(page, 'Grown-ups').click();
  await expect(
    page.getByRole('heading', { name: 'Grown-up area' }),
  ).toBeVisible();
  await expect(page.getByRole('table', { name: 'Regions' })).toHaveCount(0);
  await gate(page);
  await expect(page.getByRole('table', { name: 'Regions' })).toBeVisible();
});

test('menu viewport matrix keeps button captions and picture choices readable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openMap(page);
  await button(page, 'Settings').click();
  for (const [group, choices] of [
    ['Text size', ['Normal', 'Large', 'Extra large']],
    ['Board view', ['Auto', 'Simple', '3D']],
  ] as const) {
    const options = page.getByRole('group', { name: group });
    for (const name of choices) {
      const choice = options.getByRole('button', { name, exact: true });
      await choice.focus();
      await page.keyboard.press('Space');
      await expect(choice).toHaveAttribute('aria-pressed', 'true');
      await expect(options.locator('[aria-pressed=true]')).toHaveCount(1);
    }
    await options.getByRole('button').first().click();
  }
  await checkControlLabels(page);
  await button(page, 'Map').click();
  await button(page, 'Brain · Bolt’s brain').click();
  const board = page.locator('.neural-board');
  await expect(board).toBeVisible();
  const size = await board.boundingBox();
  expect(size?.height).toBeGreaterThan(550);
  for (const node of await board.getByRole('button').all()) {
    const box = await node.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(56);
    expect(box?.height).toBeGreaterThanOrEqual(56);
  }
  await checkControlLabels(page);
});

test('reading budget counts instructions separately from visible control captions', async ({
  page,
}) => {
  await page.setContent(`
    <h1>Settings</h1><button>Device check</button>
    <button><b aria-hidden="true">A</b>Extra large</button>
    <button aria-label="Voices"><svg aria-hidden="true"></svg><span style="opacity:0">Voices</span></button>
    <button aria-label="Language"><span class="sr-only" style="clip-path:inset(50%);position:absolute">Language</span></button>
    <button data-icon-action="back" aria-label="Back"></button>
    <button data-icon-action="close" aria-label="Close"></button>
    <button data-icon-action="play" aria-label="Play"></button>
    <p>Choose a new voice.</p>`);
  expect(await missingControlLabels(page)).toEqual([
    'Voices',
    'Language',
    'Back',
  ]);
  expect(await visibleWords(page, [], false, true)).toEqual([
    'Settings',
    'Choose',
    'a',
    'new',
    'voice',
  ]);
});

test.describe('child menu split words', () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  test.beforeEach(async ({ page }) => {
    await fakeVoice(page);
  });
  test('title, profiles, new player and quiz', async ({ page }, info) => {
    await page.goto('./');
    await button(page, 'Play').waitFor();
    const mono =
      info.project.name === 'wide-font' ||
      process.env.CODEFORGE_WIDE_FONT === '1';
    if (mono || process.env.CODEFORGE_LINUX_FONTS === '1') {
      await expect(button(page, 'Play')).toHaveCSS(
        'font-family',
        mono ? '"DejaVu Sans Mono"' : '"DejaVu Sans"',
      );
      const loaded = await page.evaluate(async () => {
        const faces = await Promise.all(
          ['DejaVu Sans', 'DejaVu Sans Mono'].flatMap((family) =>
            ['400', '700'].map((weight) =>
              document.fonts.load(weight + ' 16px "' + family + '"'),
            ),
          ),
        );
        return faces.map((matches) => matches.map((font) => font.status));
      });
      expect(loaded).toEqual([['loaded'], ['loaded'], ['loaded'], ['loaded']]);
    }
    await checkMenuWordMatrix(page, 'Title', 6);
    await button(page, 'Play').click();
    await button(page, 'New player').click();
    await page.locator('.paint-preview').waitFor();
    await checkMenuWordMatrix(page, 'New player');
    await button(page, 'Bright Fox').click();
    await button(page, 'Create player').click();
    await button(page, 'Skip').click();
    await button(page, 'Forge Lab').click();
    await button(page, 'Play 1').click();
    await quiz(page, false, (name) =>
      checkMenuWordMatrix(page, name, name === 'badge' ? undefined : 30),
    );
    await button(page, 'Map').click();
    await button(page, 'Switch player').click();
    await playerTile(page, 'Bright Fox').waitFor();
    await checkMenuWordMatrix(page, 'Players', 4);
  });
  test('post-mission quiz', async ({ page }) => {
    await seedLab(page);
    await brief(page, 12);
    await solve(page, 12);
    await button(page, 'See details').click();
    await quiz(page, true, (name) =>
      checkMenuWordMatrix(
        page,
        'Form B ' + name,
        name === 'badge' ? undefined : 30,
      ),
    );
  });
  test('maps, garage, brain, notes, certificate, settings and feedback', async ({
    page,
  }) => {
    await visitMaps(page, (place) =>
      checkMenuWordMatrix(page, place + ' map', 10),
    );
    await page.locator('.atlas-dock button').first().click();
    for (const name of ['Paint', 'Hats', 'Gadgets', 'Skills']) {
      await button(page, name).click();
      await page
        .locator(name === 'Skills' ? '.skill-meters' : '.wares')
        .waitFor();
      await checkMenuWordMatrix(page, 'Garage ' + name, 10);
    }
    await button(page, 'Bolt’s brain').click();
    await page.locator('.neural-board').waitFor();
    await checkMenuWordMatrix(page, 'Brain', 10);
    await button(page, 'Notes').click();
    await button(page, 'Certificate').waitFor();
    await checkMenuWordMatrix(page, 'Notes', 15);
    await button(page, 'Certificate').click();
    await expect(button(page, 'Save image')).toBeEnabled();
    const download = page.waitForEvent('download');
    await button(page, 'Save image').click();
    expect((await download).suggestedFilename()).toBe(
      'codeforge-certificate.png',
    );
    await checkMenuWordMatrix(page, 'Certificate');
    await button(page, 'Back to skills').click();
    await button(page, 'Brain').click();
    await button(page, 'Bolt').click();
    await button(page, 'Map').click();
    await button(page, 'Settings').click();
    await button(page, 'Feedback').waitFor();
    await checkMenuWordMatrix(page, 'Settings', 14);
    await button(page, 'Feedback').click();
    await button(page, 'Happy').waitFor();
    await checkMenuWordMatrix(page, 'Feedback', 12);
  });
});
