// The sticker box, a folder of tiny stickers: any sticker can go on any page of the sticker book, as many as the child likes, and it holds the ones on no page.
'use strict';

const { test, expect, WORDS, STICKER_SETS, STICKER_EMOJI, SET_SIZE, openApp, savedProgress, starred, artOf } = require('./helpers');

const [beach] = STICKER_SETS;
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

  // One from the dots. Only the label says where it is, with no bubble on the sticker
  const guest = WORDS[SET_SIZE];
  await expect(inBox(page, guest)).toHaveAttribute('aria-label', `${guest}, on the dots`);
  expect(await inBox(page, guest).innerText()).toBe(guest);
  await inBox(page, guest).click();
  await expect(inBox(page, guest)).toHaveClass(/here/);
  expect(await shown(page)).toEqual([...WORDS.slice(0, SET_SIZE), guest].sort());
  const after = await spots(page);
  for (const word of WORDS.slice(0, SET_SIZE)) {
    expect(Math.abs(after[word][0] - before[word][0])).toBeLessThanOrEqual(1);
    expect(Math.abs(after[word][1] - before[word][1])).toBeLessThanOrEqual(1);
  }

  // One of the page's own goes into the box
  await inBox(page, WORDS[0]).click();
  await expect(inBox(page, WORDS[0])).not.toHaveClass(/here/);
  expect((await savedProgress(page)).pages).toEqual({ [guest]: 'beach', [WORDS[0]]: 'box' });
  await page.locator('#box-close').click();
  expect(await shown(page)).toEqual([...WORDS.slice(1, SET_SIZE), guest].sort());

  // It's all still so the next time the app opens
  await page.reload();
  await expect(page.locator('#start-btn')).toBeEnabled();
  expect(await shown(page)).toEqual([...WORDS.slice(1, SET_SIZE), guest].sort());
});

test('the folder turns into a garbage can while a sticker is dragged, dropping it there puts it away, and back closes the box first', async ({ page }) => {
  await openApp(page, { progress: beachAnd(0) });
  await page.locator('#play-toggle').click();
  await settled(page);
  const [word] = WORDS;
  const from = await page.locator('#sticker-board .sticker').filter({ has: page.locator('.sticker-word', { hasText: new RegExp(`^${word}$`) }) }).boundingBox();
  const to = await page.locator('#box-btn').boundingBox();
  const bin = page.locator('#box-btn .box-bin');
  await expect(bin).toBeHidden();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await expect(bin).toBeHidden(); // just a touch
  await page.mouse.move(from.x + 60, from.y + 60, { steps: 3 });
  await expect(bin).toBeVisible();
  await expect(page.locator('#box-mini')).toBeHidden();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
  await expect(page.locator('#box-btn')).toHaveClass(/open/);
  await page.mouse.up();
  await expect(bin).toBeHidden();
  expect(await artOf(page.locator('#box-mini'))).toEqual(beach.stickers.slice(0, 4)); // the tiny stickers are back
  expect((await savedProgress(page)).pages).toEqual({ [word]: 'box' }); // kept, not thrown away
  expect(await shown(page)).toEqual(WORDS.slice(1, SET_SIZE).sort());

  await page.locator('#box-btn').click();
  await expect(page.locator('#sticker-box')).toBeVisible();
  await page.goBack({ waitUntil: 'commit' });
  await expect(page.locator('#sticker-box')).toBeHidden();
  await expect(page.locator('#play-toggle')).toHaveAttribute('aria-checked', 'true');
});

test('the folder shows the first four stickers in the box, whichever are put away, and no number', async ({ page }) => {
  const progress = beachAnd(3);
  progress.pages = { [WORDS[4]]: 'box', [WORDS[SET_SIZE + 2]]: 'box' };
  await openApp(page, { progress });
  await page.locator('#play-toggle').click();
  expect(await artOf(page.locator('#box-mini'))).toEqual(beach.stickers.slice(0, 4));
  expect(await page.locator('#box-btn').innerText()).not.toMatch(/\d/);
  await page.locator('#box-btn').click();
  expect((await artOf(page.locator('#box-list'))).slice(0, 4)).toEqual(beach.stickers.slice(0, 4));
});

test('the stickers in the box keep their order on every page, when one is tapped, and when a star is lost and earned again', async ({ page }) => {
  const progress = beachAnd(2);
  const space = STICKER_SETS[1];
  Object.assign(progress.words, starred(WORDS.slice(20, 25), (word, i) => ({ sticker: space.stickers[i], set: 'space' })));
  progress.scenes = ['beach', 'space'];
  await openApp(page, { progress });
  await page.locator('#play-toggle').click();
  const inOrder = [...beach.stickers, ...space.stickers, ...STICKER_EMOJI.slice(SET_SIZE, SET_SIZE + 2)];
  const names = new Set();
  for (let i = 0; i < 3; i++) {
    names.add(await page.locator('#page-name').innerText());
    await page.locator('#box-btn').click();
    expect(await artOf(page.locator('#box-list'))).toEqual(inOrder);
    await inBox(page, WORDS[21]).click();
    expect(await artOf(page.locator('#box-list'))).toEqual(inOrder);
    await page.locator('#box-close').click();
    expect(await artOf(page.locator('#box-mini'))).toEqual(beach.stickers.slice(0, 4));
    await page.locator('#page-next').click();
  }
  expect(names.size).toBe(3);

  // The next star fills the gap, in the same place
  await page.evaluate(([lost, next]) => { setKnown(lost, false); setKnown(next, true); renderStickers(); }, [WORDS[1], WORDS[30]]);
  await page.locator('#box-btn').click();
  expect(await artOf(page.locator('#box-list'))).toEqual(inOrder);
});

test('a page takes any number of stickers, all the same size, and none right on top of another', async ({ page }) => {
  const words = starred(WORDS.slice(0, 40), (word, i) => ({ sticker: STICKER_EMOJI[i] }));
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 1), () => ({ sticker: STICKER_EMOJI[0] })) } });
  const size = () => page.locator('#sticker-board .sticker').first().evaluate((el) => el.offsetWidth);
  const alone = await size();
  const all = await page.evaluate((more) => {
    state.progress.words = more;
    renderStickers();
    return [...els.board.children].map((el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
  }, words);
  expect(all).toHaveLength(40);
  expect(await size()).toBe(alone);
  const closest = Math.min(...all.flatMap((a, i) => all.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
  expect(closest).toBeGreaterThan(alone * 0.35);
  const { width, height } = page.viewportSize();
  expect(all.filter(({ x, y }) => x < alone / 2 || y < alone / 2 || x > width - alone / 2 || y > height - alone / 2)).toEqual([]); // none off the edge
  expect((await savedProgress(page)).pages).toBeUndefined(); // none were put in the box
});

test('a new sticker lands on a page that already has many, and the box keeps what the child put there', async ({ page }) => {
  const progress = beachAnd(20);
  const boxed = WORDS[SET_SIZE];
  progress.pages = Object.fromEntries(WORDS.slice(SET_SIZE, SET_SIZE + 20).map((word) => [word, word === boxed ? 'box' : 'beach']));
  const newest = WORDS[SET_SIZE + 19];
  delete progress.pages[newest];
  progress.stickersToSee = [newest];
  await openApp(page, { progress });
  await page.locator('#play-toggle').click();
  await expect(page.locator('#sticker-board .sticker')).toHaveCount(SET_SIZE + 19);
  expect((await savedProgress(page)).pages).toMatchObject({ [newest]: 'beach', [boxed]: 'box' });
});

// The open box covers the bottom of the page, so a sticker that landed there would seem to vanish
for (const [name, size] of [['this size', null], ['a sideways phone', { width: 740, height: 360 }]]) {
  test(`a sticker tapped in the box lands where the child can see it, above the box, on ${name}`, async ({ page }) => {
    if (size) await page.setViewportSize(size);
    await openApp(page, { progress: beachAnd(12) });
    await page.locator('#play-toggle').click();
    await page.locator('#box-btn').click();
    await settled(page);
    const top = (await page.locator('#sticker-box').boundingBox()).y;
    for (const word of WORDS.slice(SET_SIZE, SET_SIZE + 8)) {
      await inBox(page, word).click();
      await settled(page);
      const at = await page.locator(`#sticker-board .sticker[data-key="${word}"]`).evaluate((el) => {
        const r = els.home.getBoundingClientRect();
        return { top: r.top + parseFloat(el.style.top) - el.offsetHeight / 2, bottom: r.top + parseFloat(el.style.top) + el.offsetHeight / 2 };
      });
      expect(at.bottom, word).toBeLessThanOrEqual(top + 1);
      expect(at.top, word).toBeGreaterThanOrEqual(-1);
    }
  });
}

test('a finished set comes out of the box onto its new page', async ({ page }) => {
  const progress = beachAnd(0);
  const space = STICKER_SETS[1];
  const started = WORDS.slice(20, 24);
  Object.assign(progress.words, starred(started, (word, i) => ({ sticker: space.stickers[i], set: 'space' })));
  progress.pages = { [started[3]]: 'box' };
  await openApp(page, { progress });
  await page.evaluate((word) => { setKnown(word, true); markStickerToSee(word); state.scenesToFly = []; renderHome(); }, WORDS[24]);
  await page.locator('#play-toggle').click();
  await expect(page.locator('#page-name')).toContainText(space.name);
  expect(await shown(page)).toEqual(WORDS.slice(20, 25).sort());
  expect((await savedProgress(page)).pages).toBeUndefined(); // nothing left in the box
});
