// The 📦 sticker box: any sticker can go on any page of the sticker book, up to PAGE_STICKERS a page, and the rest wait in it.
'use strict';

const { test, expect, WORDS, STICKER_SETS, STICKER_EMOJI, SET_SIZE, openApp, savedProgress, starred } = require('./helpers');

const [beach] = STICKER_SETS;
const PAGE = 12; // PAGE_STICKERS in js/config.js
// The beach set, then stickers from before sets, which start on the dots
const beachAnd = (others) => ({
  words: starred(WORDS.slice(0, SET_SIZE + others), (word, i) => (i < SET_SIZE ? { sticker: beach.stickers[i], set: 'beach' } : { sticker: STICKER_EMOJI[i] })),
  scenes: ['beach'], scene: 'beach',
});
const shown = (page) => page.locator('#sticker-board .sticker').evaluateAll((all) => all.map((el) => el.dataset.key).sort());
const spots = (page) => page.locator('#sticker-board .sticker').evaluateAll((all) =>
  Object.fromEntries(all.map((el) => [el.dataset.key, [parseFloat(el.style.left), parseFloat(el.style.top)].map(Math.round)])));
const inBox = (page, word) => page.locator(`#box-list .box-sticker[data-key="${word}"]`);
const settled = (page) => page.waitForFunction(() => document.getAnimations().length === 0);

test('a tap in the box puts a sticker on the page or back, and the others stay put', async ({ page }) => {
  await openApp(page, { progress: beachAnd(2) });
  await expect(page.locator('#box-btn')).toBeHidden(); // only in sticker play
  await page.locator('#play-toggle').click();
  await settled(page);
  const before = await spots(page);
  await page.locator('#box-btn').click();
  await expect(page.locator('#sticker-box')).toBeVisible();

  // One from the dots, which wears its page's icon until it's here
  const guest = WORDS[SET_SIZE];
  await expect(inBox(page, guest).locator('.box-where')).toHaveText('⭐');
  await inBox(page, guest).click();
  await expect(inBox(page, guest)).toHaveClass(/here/);
  expect(await shown(page)).toEqual([...WORDS.slice(0, SET_SIZE), guest].sort());
  const after = await spots(page);
  for (const word of WORDS.slice(0, SET_SIZE)) {
    expect(Math.abs(after[word][0] - before[word][0])).toBeLessThanOrEqual(1);
    expect(Math.abs(after[word][1] - before[word][1])).toBeLessThanOrEqual(1);
  }

  // One of the page's own goes into the box, which counts it
  await inBox(page, WORDS[0]).click();
  await expect(inBox(page, WORDS[0])).not.toHaveClass(/here/);
  await expect(page.locator('#box-count')).toHaveText('1');
  expect((await savedProgress(page)).pages).toEqual({ [guest]: 'beach', [WORDS[0]]: 'box' });
  await page.locator('#box-close').click();
  expect(await shown(page)).toEqual([...WORDS.slice(1, SET_SIZE), guest].sort());

  // It's all still so the next time the app opens
  await page.reload();
  await expect(page.locator('#start-btn')).toBeEnabled();
  expect(await shown(page)).toEqual([...WORDS.slice(1, SET_SIZE), guest].sort());
});

test('a full page takes no more until one is put back', async ({ page }) => {
  const progress = beachAnd(PAGE - SET_SIZE + 1);
  const others = WORDS.slice(SET_SIZE, PAGE + 1);
  progress.pages = Object.fromEntries(others.slice(0, -1).map((word) => [word, 'beach']));
  await openApp(page, { progress });
  await page.locator('#play-toggle').click();
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(PAGE);
  await page.locator('#box-btn').click();
  const last = others[others.length - 1];
  await inBox(page, last).click();
  await expect(page.locator('#box-note')).toHaveText('This page is full! Put one back first.');
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(PAGE);
  await inBox(page, WORDS[0]).click();
  await inBox(page, last).click();
  await expect(inBox(page, last)).toHaveClass(/here/);
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(PAGE);
});

test('dragging a sticker onto 📦 puts it away, and back closes the box first', async ({ page }) => {
  await openApp(page, { progress: beachAnd(0) });
  await page.locator('#play-toggle').click();
  await settled(page);
  const [word] = WORDS;
  const from = await page.locator('#sticker-board .sticker').filter({ has: page.locator('.sticker-word', { hasText: new RegExp(`^${word}$`) }) }).boundingBox();
  const to = await page.locator('#box-btn').boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
  await expect(page.locator('#box-btn')).toHaveClass(/open/);
  await page.mouse.up();
  await expect(page.locator('#box-count')).toHaveText('1');
  expect(await shown(page)).toEqual(WORDS.slice(1, SET_SIZE).sort());

  await page.locator('#box-btn').click();
  await expect(page.locator('#sticker-box')).toBeVisible();
  await page.goBack({ waitUntil: 'commit' });
  await expect(page.locator('#sticker-box')).toBeHidden();
  await expect(page.locator('#play-toggle')).toHaveAttribute('aria-checked', 'true');
});

test('a page with too many from before the box keeps the dragged ones, and none are lost', async ({ page }) => {
  const words = starred(WORDS.slice(0, 20), (word, i) => ({ sticker: STICKER_EMOJI[i] }));
  const dragged = WORDS.slice(15, 18);
  await openApp(page, { progress: { words }, stickerSpots: Object.fromEntries(dragged.map((word, i) => [word, [0.5, 0.2 * (i + 1), 1]])) });
  const kept = [...WORDS.slice(0, PAGE - 3), ...dragged].sort();
  expect(await shown(page)).toEqual(kept);
  await page.locator('#play-toggle').click();
  await expect(page.locator('#box-count')).toHaveText(String(20 - PAGE));
  await page.locator('#box-btn').click();
  await expect(page.locator('#box-list .box-sticker')).toHaveCount(20);
});

test('a new sticker goes into the box when the open page is full, and comes out when its set is finished', async ({ page }) => {
  const progress = beachAnd(PAGE - SET_SIZE);
  progress.pages = Object.fromEntries(WORDS.slice(SET_SIZE, PAGE).map((word) => [word, 'beach']));
  const space = STICKER_SETS[1];
  const started = WORDS.slice(20, 24);
  Object.assign(progress.words, starred(started, (word, i) => ({ sticker: space.stickers[i], set: 'space' })));
  progress.stickersToSee = [started[3]];
  await openApp(page, { progress });
  await page.locator('#play-toggle').click();
  await expect(page.locator('#box-count')).toHaveText('1');
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(PAGE);
  expect((await savedProgress(page)).pages[started[3]]).toBe('box');
  await page.locator('#play-toggle').click();

  await page.evaluate((word) => { setKnown(word, true); markStickerToSee(word); state.scenesToFly = []; renderHome(); }, WORDS[24]);
  await page.locator('#play-toggle').click();
  await expect(page.locator('#page-name')).toContainText(space.name);
  expect(await shown(page)).toEqual(WORDS.slice(20, 25).sort());
  await expect(page.locator('#box-count')).toBeHidden();
});
