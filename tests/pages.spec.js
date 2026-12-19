// The sticker book: every unlocked scene is a page with its own stickers, and ◀ ▶ turn the page in sticker play.
'use strict';

const { test, expect, WORDS, STICKER_SETS, SET_SIZE, openApp, savedProgress, savedItem, starred } = require('./helpers');

const [beach, space] = STICKER_SETS;
// Words 1-5 finished the beach and 6-10 space, 11 and 12 started the third set, and 13 is from before sticker sets.
const fullSets = starred(WORDS.slice(0, 13), (word, i) => (i === 12 ? { sticker: '🐶' }
  : { sticker: STICKER_SETS[Math.floor(i / SET_SIZE)].stickers[i % SET_SIZE], set: STICKER_SETS[Math.floor(i / SET_SIZE)].id }));
const twoPages = { words: fullSets, scenes: ['beach', 'space'] };

const shown = (page) => page.locator('#sticker-board .sticker').evaluateAll((all) => all.map((el) => el.dataset.key).sort());
const settled = (page) => page.waitForFunction(() => document.getAnimations().length === 0);

test('each scene is a page with its own stickers, and ◀ ▶ go around them', async ({ page }) => {
  await openApp(page, { progress: twoPages });
  await expect(page.locator('#page-turner')).toBeHidden(); // only in sticker play
  await page.locator('#play-toggle').click();
  const loose = WORDS.slice(10, 13).sort();
  await expect(page.locator('#page-name')).toHaveText('⭐ Dots');
  expect(await shown(page)).toEqual(loose);

  await page.locator('#page-next').click();
  await expect(page.locator('#page-name')).toContainText(beach.name);
  await expect(page.locator('#home')).toHaveAttribute('data-bg', 'beach');
  expect(await shown(page)).toEqual(WORDS.slice(0, 5).sort());
  await page.locator('#page-next').click();
  await expect(page.locator('#page-name')).toContainText(space.name);
  expect(await shown(page)).toEqual(WORDS.slice(5, 10).sort());
  await page.locator('#page-next').click(); // after the last, the first again
  await expect(page.locator('#page-name')).toHaveText('⭐ Dots');
  await page.locator('#page-prev').click();
  await expect(page.locator('#page-name')).toContainText(space.name);

  // The page stays open on the home screen, and the next time the app opens
  await page.locator('#play-toggle').click();
  expect(await shown(page)).toEqual(WORDS.slice(5, 10).sort());
  expect((await savedProgress(page)).scene).toBe('space');
});

test('with no scene unlocked there is only one page, so no ◀ ▶', async ({ page }) => {
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 3)) } });
  await page.locator('#play-toggle').click();
  await expect(page.locator('#shuffle-btn')).toBeVisible();
  await expect(page.locator('#page-turner')).toBeHidden();
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(3);
});

test('🎲 mixes up only the open page, and dragged stickers keep their spots on the others', async ({ page }) => {
  const [inBeach] = WORDS, inSpace = WORDS[5];
  await openApp(page, { progress: { ...twoPages, scene: 'beach' }, stickerSeed: 7,
    stickerSpots: { [inBeach]: [0.5, 0.5, 1], [inSpace]: [0.6, 0.6, 2] } });
  await page.locator('#play-toggle').click();
  await settled(page);
  const spots = () => page.locator('#sticker-board .sticker').evaluateAll((all) => all.map((el) => [el.dataset.key, el.style.left, el.style.top].join(' ')).sort());
  const beachBefore = await spots();
  await page.locator('#page-next').click();
  const spaceBefore = await spots();
  await page.locator('#page-prev').click();
  await page.locator('#shuffle-btn').click();
  expect(await spots()).not.toEqual(beachBefore);
  await page.locator('#page-next').click();
  expect(await spots()).toEqual(spaceBefore);
  expect(JSON.parse(await savedItem(page, 'sightWords.stickerSpots.v1'))).toEqual({ [inSpace]: [0.6, 0.6, 2] });
});

test('🎲 stays on an empty page, where a tap wiggles the sticker folder instead of rolling', async ({ page }) => {
  const progress = { words: starred(WORDS.slice(0, 5), (word, i) => ({ sticker: beach.stickers[i], set: 'beach' })), scenes: ['beach'] };
  await openApp(page, { progress }); // every sticker is on the beach, so the dots are empty
  await page.locator('#play-toggle').click();
  await expect(page.locator('#page-name')).toHaveText('⭐ Dots');
  expect(await shown(page)).toEqual([]);
  await page.locator('#shuffle-btn').click();
  await expect(page.locator('#box-btn')).toHaveClass(/wiggle/);
  await expect(page.locator('#shuffle-die')).not.toHaveClass(/roll/);
  expect(await savedItem(page, 'sightWords.stickerSeed.v1')).toBeNull(); // nothing was mixed up

  await page.locator('#page-next').click(); // a page with stickers rolls as usual
  await page.locator('#shuffle-btn').click();
  await expect(page.locator('#shuffle-die')).toHaveClass(/roll/);
});

test('🎲 shows before the first sticker too, where a tap wiggles the switch, back toward reading', async ({ page }) => {
  await openApp(page, { progress: { words: {} } });
  await page.locator('#play-toggle').click();
  await expect(page.locator('#box-btn')).toBeHidden(); // no stickers, so no folder yet
  await page.locator('#shuffle-btn').click();
  await expect(page.locator('#play-toggle')).toHaveClass(/wiggle/);
});

test('turning pages quickly, while one still slides in, never moves the stickers', async ({ page }) => {
  await openApp(page, { progress: twoPages, stickerSeed: 7 });
  await page.locator('#play-toggle').click();
  await settled(page);
  const [slow, quick] = await page.evaluate(async () => {
    const spots = () => [...els.board.children].map((el) => [el.dataset.key, el.style.left, el.style.top].join(' '));
    const still = () => Promise.all(els.board.getAnimations().map((a) => a.finished));
    const all = { slow: [], quick: [] };
    for (let i = 0; i < 3; i++) { turnPage(1); all.slow.push(spots()); await still(); }
    for (let i = 0; i < 3; i++) { turnPage(1); all.quick.push(spots()); }
    return [all.slow, all.quick];
  });
  expect(quick).toEqual(slow);
});

test('a new sticker lands on the open page, and a finished set comes together on its own', async ({ page }) => {
  // Four of space's five, two of them put on the beach page before
  const words = starred(WORDS.slice(0, 9), (word, i) => ({ sticker: STICKER_SETS[Math.floor(i / 5)].stickers[i % 5], set: i < 5 ? 'beach' : 'space' }));
  await openApp(page, {
    progress: { words, scenes: ['beach'], scene: 'beach', pages: { [WORDS[5]]: 'beach', [WORDS[6]]: 'beach' }, stickersToSee: [WORDS[8]] },
    stickerSpots: { [WORDS[5]]: [0.5, 0.5, 1] },
  });
  expect(await shown(page)).toEqual(WORDS.slice(0, 7).sort());
  await page.locator('#play-toggle').click();
  await expect(page.locator('#sticker-board .sticker.pop')).toHaveCount(1);
  expect(await shown(page)).toEqual([...WORDS.slice(0, 7), WORDS[8]].sort());
  expect((await savedProgress(page)).pages).toEqual({ [WORDS[5]]: 'beach', [WORDS[6]]: 'beach', [WORDS[8]]: 'beach' });
  await page.locator('#play-toggle').click();

  // The last star of the set, as I know it! gives it
  await page.evaluate((word) => { setKnown(word, true); markStickerToSee(word); state.scenesToFly = []; renderHome(); }, WORDS[9]);
  const progress = await savedProgress(page);
  expect(progress.scenes).toEqual(['beach', 'space']);
  expect(progress.pages).toBeUndefined();
  expect(await savedItem(page, 'sightWords.stickerSpots.v1')).toBeNull();

  // The book opens at the new page, and its five stickers pop out
  await page.locator('#play-toggle').click();
  await expect(page.locator('#page-name')).toContainText(space.name);
  await expect(page.locator('#sticker-board .sticker.pop')).toHaveCount(SET_SIZE);
  expect(await shown(page)).toEqual(WORDS.slice(5, 10).sort());
  await expect(page.locator('#scenes-badge')).toBeHidden(); // the new scene has been seen
});

test('progress from before the book keeps every sticker, and dragged ones keep their spots', async ({ page }) => {
  const spot = [0.31, 0.62, 1_700_000_000_000];
  await openApp(page, { progress: { ...twoPages, scene: 'space', prizes: [{ emoji: '🐱', at: 1_700_000_100_000 }] },
    stickerSeed: 42, stickerSpots: { [WORDS[1]]: spot, 'prize-0': spot } });
  await page.locator('#play-toggle').click();
  const all = [];
  for (let i = 0; i < 3; i++) {
    all.push(...await shown(page));
    for (const key of [WORDS[1], 'prize-0']) {
      const at = await page.evaluate((k) => {
        const el = [...els.board.children].find((s) => s.dataset.key === k);
        return el && [parseFloat(el.style.left) / els.board.clientWidth, parseFloat(el.style.top) / els.board.clientHeight].map((n) => n.toFixed(2));
      }, key);
      if (at) expect(at).toEqual(['0.31', '0.62']);
    }
    await page.locator('#page-next').click();
  }
  expect(all.sort()).toEqual([...WORDS.slice(0, 13), 'prize-0'].sort());
});
