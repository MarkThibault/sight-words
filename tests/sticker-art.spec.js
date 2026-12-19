// The sticker pictures (js/sticker-art.js): every sticker has one, and a saved emoji still names it.
'use strict';

const { test, expect, WORDS, STICKER_EMOJI, openApp, savedProgress, starred, artOf } = require('./helpers');

test('every sticker has its own picture that loads', async ({ page }) => {
  await openApp(page);
  const { pictures, broken } = await page.evaluate(async () => {
    const all = ALL_STICKERS.map((emoji) => makeStickerArt('', emoji).firstChild);
    const results = await Promise.allSettled(all.map((img) => img.decode()));
    return { pictures: all.map((img) => img.src), broken: ALL_STICKERS.filter((emoji, i) => results[i].status === 'rejected') };
  });
  expect(broken).toEqual([]);
  expect(new Set(pictures).size).toBe(pictures.length); // no two stickers share one
});

test('an animal earned as a head shows its whole body, and what is saved does not change', async ({ page }) => {
  const progress = {
    words: starred(WORDS.slice(0, 5), (word, i) => ({ sticker: ['🐮', '🐷', '🐔', '🐴', '🚜'][i], set: 'farm' })),
    scenes: ['farm'],
    prizes: [{ emoji: '🐶', at: 1_700_000_000_000 }],
  };
  await openApp(page, { progress });
  await page.locator('#play-toggle').click();
  await page.locator('#box-btn').click(); // My stickers lists every page's
  const pictures = await page.locator('#sticker-box .sticker-picture').evaluateAll((all) => Object.fromEntries(all.map((img) => [img.alt, img.src])));
  expect(Object.keys(pictures).sort()).toEqual(['🐮', '🐷', '🐔', '🐴', '🚜', '🐶'].sort());
  expect(pictures['🐮']).toContain('emoji_u1f404.svg'); // 🐄
  expect(pictures['🐶']).toContain('emoji_u1f415.svg'); // 🐕
  expect(pictures['🚜']).toContain('emoji_u1f69c.svg');

  const saved = await savedProgress(page);
  expect(WORDS.slice(0, 5).map((w) => saved.words[w].sticker)).toEqual(['🐮', '🐷', '🐔', '🐴', '🚜']);
  expect(await page.evaluate(() => setStickersEarned(STICKER_SETS.find((set) => set.id === 'farm')).length)).toBe(5); // the set is still finished
});

test('stickers that were only a head become the ones that took their place, in sets and among the prizes', async ({ page }) => {
  const sets = [['🦁', 'jungle'], ['🐵', 'jungle'], ['👽', 'space'], ['👸', 'castle'], ['🦄'], ['🦊']]; // the last two are from before sets
  const progress = {
    words: starred(WORDS.slice(0, sets.length), (word, i) => ({ sticker: sets[i][0], ...(sets[i][1] && { set: sets[i][1] }) })),
    prizes: ['🐻', '🐼', '🐨', '🐸', '🐹', '🐶'].map((emoji, i) => ({ emoji, at: 1_700_000_000_000 + i })),
  };
  await openApp(page, { progress });
  const now = () => page.evaluate((words) => {
    saveProgress();
    return [...words.map(stickerFor), ...prizeStickers().map((p) => p.emoji)];
  }, WORDS.slice(0, sets.length));
  const expected = ['🐆', '🐵', '🛰️', '🦄', '🦚', '🦌', '🦫', '🦥', '🦘', '🦛', '🐿️', '🐶'];
  expect(await now()).toEqual(expected);
  expect(await page.evaluate((all) => all.filter((e) => !ALL_STICKERS.includes(e)), expected)).toEqual([]);
  expect(await page.evaluate(() => setStickersEarned(STICKER_SETS.find((set) => set.id === 'castle')))).toEqual(['🦄']);
  await page.evaluate(() => { state.progress = loadProgress(); }); // loading the new save changes nothing more
  expect(await now()).toEqual(expected);
});

test('a picture that cannot load shows the emoji instead', async ({ page }) => {
  await page.route('**/stickers/*.svg*', (route) => route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '' }));
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 1), () => ({ sticker: STICKER_EMOJI[0] })) } });
  await expect(page.locator('#sticker-board .sticker-art')).toHaveText(STICKER_EMOJI[0]);
  expect(await artOf(page.locator('#sticker-board .sticker-art'))).toEqual([]);
});
