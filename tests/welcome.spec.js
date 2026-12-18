// The first-time welcome: a note for the grown-up, then a pointing hand that shows the child where to tap.
'use strict';

const { test, expect } = require('@playwright/test');
const { openApp, savedItem, starred, WORDS } = require('./helpers');

const WELCOME_KEY = 'sightWords.welcome.v1';

// A brand-new device: nothing saved at all, so the welcome shows.
async function openFresh(page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#start-btn')).toBeEnabled();
}

test('the first time the app opens, a welcome for the grown-up shows once, then a hand points the child to Let\'s Read! and to the word', async ({ page }) => {
  await openFresh(page);
  const welcome = page.locator('#welcome');
  await expect(welcome).toBeVisible();
  await expect(welcome).toContainText('press and hold');

  await page.locator('#welcome-go').click();
  await expect(welcome).toBeHidden();
  await expect(page.locator('#start-btn')).toHaveClass(/coach/);

  await page.locator('#start-btn').click();
  await expect(page.locator('#start-btn')).not.toHaveClass(/coach/);
  await expect(page.locator('#card')).toHaveClass(/coach/);

  await page.locator('#card').click(); // hearing the word is the last step
  await expect(page.locator('#card')).not.toHaveClass(/coach/);
  expect(await savedItem(page, WELCOME_KEY)).toBe('done');

  await page.reload();
  await expect(page.locator('#start-btn')).toBeEnabled();
  await expect(welcome, 'only ever once').toBeHidden();
  await expect(page.locator('#start-btn')).not.toHaveClass(/coach/);
});

test('back closes the welcome like its button, and the hand waits on Let\'s Read! after a reload', async ({ page }) => {
  await openFresh(page);
  await expect(page.locator('#welcome')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#welcome')).toBeHidden();
  await expect(page.locator('#start-btn')).toHaveClass(/coach/);

  await page.reload();
  await expect(page.locator('#start-btn')).toBeEnabled();
  await expect(page.locator('#welcome')).toBeHidden();
  await expect(page.locator('#start-btn'), 'the child hasn\'t started a round yet').toHaveClass(/coach/);
});

test('someone who has played before never sees the welcome or the hand', async ({ page }) => {
  await openApp(page); // marked as having seen the old grown-up tip, like every device that opened an older version
  await expect(page.locator('#welcome')).toBeHidden();
  await expect(page.locator('#start-btn')).not.toHaveClass(/coach/);
  await page.locator('#start-btn').click();
  await expect(page.locator('#card')).not.toHaveClass(/coach/);
});

test('🛠️ on localhost shows the welcome again, and the hand after it, without touching progress', async ({ page }) => {
  await openApp(page);
  const before = await savedItem(page, 'sightWords.progress.v1');
  await page.locator('#dev-btn').click();
  await page.locator('#dev-welcome').click();
  await expect(page.locator('#welcome')).toBeVisible();
  await page.locator('#welcome-go').click();
  await expect(page.locator('#start-btn')).toHaveClass(/coach/);
  expect(await savedItem(page, 'sightWords.progress.v1')).toBe(before);
});

test('🛠️ Start fresh clears everything, as on a new device, so the welcome shows, and Restore puts progress back', async ({ page }) => {
  await openApp(page, { progress: starred(WORDS.slice(0, 3)), offWords: WORDS.slice(-2) });
  const before = await page.evaluate(() => Object.fromEntries(
    Object.keys(localStorage).filter((key) => key.startsWith('sightWords.')).map((key) => [key, localStorage.getItem(key)])));
  await page.locator('#dev-btn').click();
  await Promise.all([page.waitForEvent('domcontentloaded'), page.locator('#dev-fresh').click()]);
  await expect(page.locator('#welcome')).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('sightWords.') && key !== 'sightWords.welcome.v1')),
    'nothing saved but the welcome\'s step').toEqual([]);

  await page.locator('#welcome-go').click();
  await page.locator('#dev-btn').click();
  await Promise.all([page.waitForEvent('domcontentloaded'), page.locator('#dev-restore').click()]);
  await expect(page.locator('#start-btn')).toBeEnabled();
  const after = await page.evaluate(() => Object.fromEntries(
    Object.keys(localStorage).filter((key) => key.startsWith('sightWords.')).map((key) => [key, localStorage.getItem(key)])));
  expect(after).toEqual(before);
  await expect(page.locator('#welcome')).toBeHidden();
});
