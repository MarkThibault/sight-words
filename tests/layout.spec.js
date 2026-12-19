// The home screen at phone and tablet sizes: stickers stay put, out from behind sticker play's buttons.
'use strict';

const { test, expect, WORDS, STICKER_SETS, STICKER_EMOJI, openApp, starred, openGrownupCorner } = require('./helpers');

const STICKERS = 12;
// Stickers from before sticker sets stay together on the dots, where any number of them can be.
const onTheDots = (count) => starred(WORDS.slice(0, count), (word, i) => ({ sticker: STICKER_EMOJI[i] }));
// Their scenes are already unlocked (so 🖼️ and ◀ ▶ show), or "set complete!" would play over the screen and catch the tap
const scenes = STICKER_SETS.map((set) => set.id);
const withStickers = { progress: { words: onTheDots(STICKERS), scenes }, stickerSeed: 7 };

const settled = (page) => page.waitForFunction(() => document.getAnimations().length === 0);

// Which stickers are behind one of sticker play's buttons, and how many sit somewhere other than where they'd be placed
// for the screen as it is now: more than 0 means the screen changed after they were placed.
const checkStickers = (page) => page.evaluate(() => {
  const hits = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const stickers = [...els.board.querySelectorAll('.sticker')];
  const behind = [els.trophyBtn, els.shuffleBtn, els.scenesBtn, els.playToggle, els.pageTurner, els.boxBtn].flatMap((button) => stickers
    .filter((sticker) => hits(sticker.querySelector('.sticker-art').getBoundingClientRect(), button.getBoundingClientRect()))
    .map((sticker) => `${sticker.dataset.key} behind #${button.id}`));
  const keys = pageStickers().map((s) => s.key);
  const slots = stickerSlots(keys.length);
  const outOfPlace = stickers.filter((el) => {
    const slot = slots[keys.indexOf(el.dataset.key)];
    return Math.abs(parseFloat(el.style.left) - slot.x) > 1 || Math.abs(parseFloat(el.style.top) - slot.y) > 1;
  }).length;
  return { behind, outOfPlace };
});

// Stickers are placed while 🏆 🎲 and 🖼️ are tucked away behind the 🐵/🙈 switch, so the spots they slide into have to
// be kept clear.
test('in sticker play, stickers stay out from behind 🏆 🎲 🖼️ the page name and the sticker folder', async ({ page }) => {
  await openApp(page, withStickers);
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(STICKERS);
  await page.waitForLoadState('load'); // every font has arrived
  await page.locator('#play-toggle').click();
  await expect(page.locator('#scenes-btn')).toBeVisible();
  await settled(page); // the buttons have finished sliding out
  expect(await checkStickers(page)).toEqual({ behind: [], outOfPlace: 0 });
});

// On a slow first visit, the stickers are placed before the Andika font arrives, and the page name changes size when it
// does. The stickers have to move out of its way. A wide backup font makes the change big enough to matter.
test('stickers move out of the way when the font arrives late', async ({ page }) => {
  await page.route(/style\.css/, async (route) => {
    const response = await route.fetch();
    const css = (await response.text()).replace(/(--font: 'Andika'),[^;]*;/, "$1, 'Courier New', monospace;");
    await route.fulfill({ response, body: css });
  });
  let fontMayArrive;
  const held = new Promise((resolve) => { fontMayArrive = resolve; });
  await page.route(/\/fonts\/.*\.woff2$/, async (route) => { await held; await route.continue(); });

  await openApp(page, withStickers);
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(STICKERS);
  const nameWidth = () => page.evaluate(() => els.pageTurner.getBoundingClientRect().width);
  const before = await nameWidth();
  await page.locator('#play-toggle').click();
  await settled(page);
  fontMayArrive();
  await page.waitForLoadState('load');
  await expect.poll(nameWidth).not.toBe(before);
  await expect.poll(() => checkStickers(page)).toEqual({ behind: [], outOfPlace: 0 });
});

// The title panel covers the ones in the middle, and opening the switch only uncovers them: a sticker never moves or
// changes size on its own, even when a new one lands on the page.
test('stickers stay where they are, at the same size, when sticker play opens and closes', async ({ page }) => {
  const [dragged] = WORDS;
  const newest = WORDS[STICKERS - 1];
  await openApp(page, { progress: { ...withStickers.progress, stickersToSee: [newest] }, stickerSeed: 7, stickerSpots: { [dragged]: [0.5, 0.9, 1] } });
  await page.waitForLoadState('load');
  const board = () => page.evaluate((key) => [...els.board.children].filter((el) => el.dataset.key !== key)
    .map((el) => `${el.dataset.key} ${el.style.left} ${el.style.top} ${el.offsetWidth}`).sort(), newest);
  const moving = () => page.evaluate(() => [...els.board.children].flatMap((el) => el.getAnimations()).filter((a) => a.id === 'glide').length);
  const before = await board();
  expect(before).toHaveLength(STICKERS - 1);
  const behindTitle = await page.evaluate(() => {
    const title = els.homeCenter.getBoundingClientRect();
    return [...els.board.children].filter((el) => { const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
      return x > title.left && x < title.right && y > title.top && y < title.bottom; }).length;
  });
  expect(behindTitle).toBeGreaterThan(2); // the middle is used, not left empty

  await page.locator('#play-toggle').click();
  expect(await moving()).toBe(0);
  expect(await board()).toEqual(before);
  await expect(page.locator(`#sticker-board .sticker[data-key="${newest}"]`)).toBeVisible();
  await page.locator('#play-toggle').click();
  expect(await moving()).toBe(0);
  expect(await board()).toEqual(before);
});

// Picked up while it's still gliding to its new spot, a sticker stays under the finger instead of jumping.
test('a sticker can be caught while it glides', async ({ page }) => {
  await openApp(page, withStickers);
  await page.waitForLoadState('load');
  await page.locator('#play-toggle').click();
  await page.waitForFunction(() => document.getAnimations().length === 0);
  const jump = await page.evaluate(() => {
    shuffleStickers();
    const middle = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const glides = [...els.board.children].filter((el) => el.getAnimations().length);
    const el = glides.sort((a, b) => Math.abs(parseFloat(b.style.left) - middle(b)[0]) - Math.abs(parseFloat(a.style.left) - middle(a)[0]))[0];
    el.setPointerCapture = () => {}; // a made-up touch can't be captured
    const [x, y] = middle(el);
    el.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, button: 0, pointerId: 1 }));
    const [x2, y2] = middle(el);
    return Math.hypot(x2 - x, y2 - y);
  });
  expect(jump).toBeLessThan(2);
});

test('the dotted lines on the home screen have the same space above and below as each other', async ({ page }) => {
  await openApp(page);
  const spaces = () => page.evaluate(() => {
    const px = (el, prop) => parseFloat(getComputedStyle(el)[prop]);
    const title = document.querySelector('.home-center h1');
    const games = document.querySelector('.more-games');
    return {
      title: [px(title, 'paddingBottom'), px(title, 'marginBottom')],
      games: [px(games, 'marginTop'), px(games, 'paddingTop')],
    };
  });
  // At this project's size, and on a short phone
  for (const size of [null, { width: 360, height: 600 }]) {
    if (size) await page.setViewportSize(size);
    const { title, games } = await spaces();
    expect(title[0], 'above and below the title line').toBe(title[1]);
    expect(title, 'the title line and the games line').toEqual(games);
  }
});

test('the ‹ and › of This week sit in the middle of their round buttons', async ({ page }) => {
  await openApp(page);
  await openGrownupCorner(page);
  // Where the arrow's ink is, from the font's own measurements: the line box centers easily, but the arrows are
  // drawn low in it, at the height of small letters
  const offsets = await page.evaluate(() => ['week-prev', 'week-next'].map((id) => {
    const button = document.getElementById(id);
    const style = getComputedStyle(button);
    const range = document.createRange();
    range.selectNodeContents(button);
    const text = range.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    const canvas = document.createElement('canvas').getContext('2d');
    canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ink = canvas.measureText(button.textContent);
    const baseline = text.top + ink.fontBoundingBoxAscent;
    const inkMiddle = { x: text.left + (ink.actualBoundingBoxRight - ink.actualBoundingBoxLeft) / 2,
      y: baseline + (ink.actualBoundingBoxDescent - ink.actualBoundingBoxAscent) / 2 };
    return { x: inkMiddle.x - (box.left + box.width / 2), y: inkMiddle.y - (box.top + box.height / 2) };
  }));
  for (const { x, y } of offsets) {
    expect(Math.abs(x)).toBeLessThanOrEqual(1);
    expect(Math.abs(y)).toBeLessThanOrEqual(1);
  }
});
