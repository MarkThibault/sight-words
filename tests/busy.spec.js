// Things that wait while the child is busy: a downloaded update installing by itself, and new stickers flying into
// the 🐵/🙈 switch. Neither may interrupt sticker play, another screen, a pop-up or a "set complete!" celebration.
'use strict';

const { test, expect, WORDS, openApp, openGrownupCorner } = require('./helpers');

// Offline play (and so real updates) is off on localhost, so the tests stand in a downloaded version that's
// waiting, and ask the app what it does on being reopened (js/offline.js).
const reopenWithUpdateWaiting = (page) => page.evaluate(() => {
  swRegistration = { waiting: { postMessage() {} }, update: () => Promise.resolve() };
  updateOnReopen();
  return installingUpdate;
});

test('a waiting update installs on reopening only when nothing is in the way', async ({ page }) => {
  await openApp(page);
  const updateButton = page.locator('#update-btn');

  // Sticker play: it waits, with the Update button on offer
  await page.locator('#play-toggle').click();
  expect(await reopenWithUpdateWaiting(page)).toBe(false);
  await page.locator('#play-toggle').click();
  await expect(updateButton).toBeVisible();

  // A pop-up open
  await openGrownupCorner(page);
  expect(await reopenWithUpdateWaiting(page)).toBe(false);
  await page.locator('#panel-close').click();

  // Another screen
  await page.locator('#start-btn').click();
  expect(await reopenWithUpdateWaiting(page)).toBe(false);
  await page.locator('#home-btn').click();

  // A "set complete!" celebration
  await page.evaluate(() => { state.celebrating = true; });
  expect(await reopenWithUpdateWaiting(page)).toBe(false);
  await page.evaluate(() => { state.celebrating = false; });

  // Nothing in the way: it installs straight away
  expect(await reopenWithUpdateWaiting(page)).toBe(true);
  await expect(page.locator('#app-version')).toHaveText('Updating…');
});

test('new stickers wait to fly in while a pop-up is open', async ({ page }) => {
  await openApp(page, { offWords: WORDS.slice(2) });
  await page.locator('#start-btn').click();
  await page.locator('#know-btn').click();

  // Straight home and into the Grown-up Corner, before the new sticker takes off. Both happen in one step: its
  // button needs a long press, longer than the app waits (FLY_IN_DELAY_MS), so the corner is opened directly.
  await page.evaluate(() => {
    els.homeBtn.click();
    openPanel();
  });
  await expect(page.locator('#parent-panel')).toBeVisible();
  await page.waitForTimeout(2500); // longer than a fly-in takes
  await expect(page.locator('body > .sticker.flying')).toHaveCount(0);
  await page.locator('#panel-close').click();
  await expect(page.locator('#play-badge')).toBeHidden(); // still waiting for the next visit home

  // The next time the home screen shows, it flies in and the switch counts it
  await page.locator('#start-btn').click();
  const flying = page.waitForFunction(() => document.querySelector('body > .sticker.flying')); // looks every frame: the flight is short
  await page.locator('#home-btn').click();
  await flying;
  await expect(page.locator('#play-badge')).toHaveText('1', { timeout: 5_000 });
});
