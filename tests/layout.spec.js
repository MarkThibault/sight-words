// The home screen at phone and tablet sizes: stickers stay out from behind the title and buttons.
'use strict';

const { test, expect, WORDS, STICKER_SETS, STICKER_EMOJI, openApp, starred, openGrownupCorner } = require('./helpers');

// With all 31 stickers, short phones run out of room and stickers overlap the buttons (a known limit), so this
// uses a number that should always fit.
const STICKERS = 12;
// Stickers from before sticker sets stay together on the dots, where any number of them can be.
const onTheDots = (count) => starred(WORDS.slice(0, count), (word, i) => ({ sticker: STICKER_EMOJI[i] }));
const withStickers = { progress: { words: onTheDots(STICKERS) }, stickerSeed: 7 };

// Which sticker covers which part of the screen (by the part's id), and how many stickers sit somewhere other than
// where they'd be placed for the screen as it is now: more than 0 means the screen changed after they were placed.
const checkStickers = (page) => page.evaluate(() => {
  const parts = [els.homeCenter, els.starCount, els.trophyMeter, els.settingsBtn, els.playToggle, els.recorderBtn,
    els.shuffleBtn, els.scenesBtn, els.trophyBtn, els.appVersion, els.updateBtn, els.devBtn].filter((el) => !el.hidden);
  const hits = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const stickers = [...els.board.querySelectorAll('.sticker')];
  const covering = stickers.flatMap((sticker) => {
    const art = sticker.querySelector('.sticker-art').getBoundingClientRect();
    return parts.filter((part) => hits(art, part.getBoundingClientRect())).map((part) => `${sticker.dataset.key} on #${part.id}`);
  });
  const keys = pageStickers().map((s) => s.key);
  const slots = stickerSlots(keys.length);
  const outOfPlace = stickers.filter((el) => {
    const slot = slots[keys.indexOf(el.dataset.key)];
    return Math.abs(parseFloat(el.style.left) - slot.x) > 1 || Math.abs(parseFloat(el.style.top) - slot.y) > 1;
  }).length;
  return { covering, outOfPlace };
});

test(`${STICKERS} stickers stay off the title, buttons and pills`, async ({ page }) => {
  await openApp(page, withStickers);
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(STICKERS);
  await page.waitForLoadState('load'); // every font has arrived
  expect(await checkStickers(page)).toEqual({ covering: [], outOfPlace: 0 });
});

// On a slow first visit, the stickers are placed before the Andika font arrives, and the title changes size when it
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
  const before = await page.evaluate(() => els.homeCenter.getBoundingClientRect().height);
  fontMayArrive();
  await page.waitForLoadState('load');
  await expect.poll(() => page.evaluate(() => els.homeCenter.getBoundingClientRect().height)).not.toBe(before);
  await expect.poll(() => checkStickers(page)).toEqual({ covering: [], outOfPlace: 0 });
});

// Outside sticker play, 🏆 🎲 and 🖼️ are tucked away behind the 🐵/🙈 switch, and slide out beside it when it opens.
// Stickers are placed while they're tucked away, so the spot they slide into has to be kept clear too.
test('in sticker play, stickers stay out from behind 🏆 🎲 🖼️ the page name and 📦', async ({ page }) => {
  // Their scenes are already unlocked (so 🖼️ shows), or "set complete!" would play over the screen and catch the tap
  const scenes = STICKER_SETS.map((set) => set.id);
  await openApp(page, { progress: { words: onTheDots(12), scenes }, stickerSeed: 7 });
  await page.waitForLoadState('load');
  await page.locator('#play-toggle').click();
  await expect(page.locator('#scenes-btn')).toBeVisible();
  await page.waitForFunction(() => document.getAnimations().length === 0); // the buttons have finished sliding out

  const behind = await page.evaluate(() => {
    const hits = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    return [els.trophyBtn, els.shuffleBtn, els.scenesBtn, els.playToggle, els.pageTurner, els.boxBtn].flatMap((button) => [...els.board.querySelectorAll('.sticker')]
      .filter((sticker) => hits(sticker.querySelector('.sticker-art').getBoundingClientRect(), button.getBoundingClientRect()))
      .map((sticker) => `${sticker.dataset.key} behind #${button.id}`));
  });
  expect(behind).toEqual([]);
});

// The title panel is hidden in sticker play, so the stickers spread out into the middle and get bigger, then go back
// around the title when the switch is slid back. One the child has dragged keeps its spot either way.
test('in sticker play, stickers use the middle of the screen and are bigger', async ({ page }) => {
  const scenes = STICKER_SETS.map((set) => set.id);
  const [dragged] = WORDS;
  await openApp(page, { progress: { words: onTheDots(12), scenes }, stickerSeed: 7,
    stickerSpots: { [dragged]: [0.5, 0.9, 1] } });
  await page.waitForLoadState('load');
  const board = () => page.evaluate((key) => {
    const title = els.homeCenter.getBoundingClientRect();
    const stickers = [...els.board.querySelectorAll('.sticker')];
    const draggedOne = stickers.find((el) => el.dataset.key === key);
    return {
      size: draggedOne.offsetWidth,
      dragged: [parseFloat(draggedOne.style.left) / els.board.clientWidth, parseFloat(draggedOne.style.top) / els.board.clientHeight],
      inMiddle: stickers.filter((el) => {
        const [x, y] = [parseFloat(el.style.left), parseFloat(el.style.top)];
        return el !== draggedOne && x > title.left && x < title.right && y > title.top && y < title.bottom;
      }).length,
      spots: stickers.map((el) => `${el.dataset.key} ${el.style.left} ${el.style.top}`).sort(),
    };
  }, dragged);

  const before = await board();
  await page.locator('#play-toggle').click();
  await expect.poll(async () => (await board()).inMiddle).toBeGreaterThan(2);
  const playing = await board();
  expect(playing.size).toBeGreaterThan(before.size * 1.3);
  expect(playing.dragged[0]).toBeCloseTo(0.5, 2);
  expect(playing.dragged[1]).toBeCloseTo(0.9, 2);

  await page.locator('#play-toggle').click();
  await expect.poll(board).toEqual(before);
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
