// The developer page with every scene and sticker (stickers.html), opened from 🛠️.
'use strict';

const { test, expect, STICKER_SETS, STICKER_EMOJI, openApp } = require('./helpers');

test('the stickers page shows every scene with its set, and every other sticker', async ({ page }) => {
  await openApp(page);
  await page.locator('#dev-btn').click();
  await page.locator('.dev-link[href="stickers.html"]').click();
  await expect(page.locator('.scene')).toHaveCount(STICKER_SETS.length);
  for (const [i, set] of STICKER_SETS.entries()) {
    const card = page.locator('.scene').nth(i);
    await expect(card.locator('h3')).toContainText(set.name);
    await expect(card.locator('.row span')).toHaveText(set.stickers);
  }
  await expect(page.locator('#others span')).toHaveText(STICKER_EMOJI);
  const drawn = () => page.locator('.picture').evaluateAll((all) => all.filter((el) => el.style.backgroundImage.startsWith('url("data:image/svg')).length);
  expect(await drawn()).toBe(STICKER_SETS.length);

  await page.locator('[data-shape="phone"]').click();
  expect(await drawn()).toBe(STICKER_SETS.length);
  await expect(page.locator('.art').first()).toBeHidden();
  await page.locator('#on-scene').click();
  await expect(page.locator('.art').first()).toBeVisible();
});
