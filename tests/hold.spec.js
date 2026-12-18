// Opening the Grown-up corner with a real touch on ⚙️: a press and hold that forgives a finger that slips, with a
// message beside the button. The other tests use a mouse that never moves, which can't catch a lost touch.
'use strict';

const { test, expect, openApp } = require('./helpers');

test.use({ hasTouch: true });

// A finger on the middle of ⚙️. Every touch goes through the browser's own touch handling, which takes a moving
// finger for a scroll unless the button says otherwise.
async function touchGear(page) {
  const box = await page.locator('#settings-btn').boundingBox();
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const cdp = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await send('touchStart', [at]);
  return {
    // Slides in small steps to this far from where it started
    slide: async (dx, dy) => {
      for (let i = 1; i <= 5; i++) await send('touchMove', [{ x: at.x + (dx * i) / 5, y: at.y + (dy * i) / 5 }]);
    },
    lift: () => send('touchEnd', []),
  };
}

const corner = (page) => page.locator('#parent-panel');
const tip = (page) => page.locator('#hold-tip');

for (const [way, dx, dy] of [['down', 0, 30], ['sideways', -30, 0], ['off the button', -35, 45]]) {
  test(`holding ⚙️ still opens the Grown-up corner when the finger slips ${way}`, async ({ page }) => {
    await openApp(page);
    const finger = await touchGear(page);
    await finger.slide(dx, dy);
    await expect(corner(page)).toBeVisible();
    await finger.lift();
    await expect(corner(page)).toBeVisible(); // lifting doesn't close it
    await expect(tip(page)).toBeHidden();
  });
}

test('"Keep holding…" shows beside ⚙️, and letting go early says "Hold longer" for a moment', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => { // what the message says, noted as it changes, so a slow computer can't miss it
    window.tips = [];
    const el = document.getElementById('hold-tip');
    new MutationObserver(() => tips.push(el.hidden ? '' : el.innerText.trim()))
      .observe(el, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true, characterData: true });
  });
  const finger = await touchGear(page);
  await finger.lift();
  await expect(tip(page)).toHaveText('Hold longer');
  await expect(tip(page)).toBeHidden();
  const tips = await page.evaluate(() => window.tips);
  expect(tips[0]).toBe('Keep holding…');
  await page.waitForTimeout(500);
  await expect(corner(page)).toBeHidden();
});

test('sliding far away from ⚙️ gives up', async ({ page }) => {
  await openApp(page);
  const finger = await touchGear(page);
  await finger.slide(-60, 150);
  await expect(tip(page)).toHaveText('Hold longer');
  await page.waitForTimeout(1000);
  await expect(corner(page)).toBeHidden();
  await finger.lift();
});

test('the message fits between the 🐵 switch and ⚙️, on small phones too', async ({ page }) => {
  await openApp(page);
  for (const size of [null, { width: 320, height: 568 }, { width: 360, height: 640 }, { width: 640, height: 360 }]) {
    if (size) await page.setViewportSize(size);
    for (const early of [false, true]) {
      const gaps = await page.evaluate((isEarly) => {
        showHoldTip(isEarly);
        const box = els.holdTip.getBoundingClientRect();
        return { left: box.left - els.playToggle.getBoundingClientRect().right, right: els.settingsBtn.getBoundingClientRect().left - box.right };
      }, early);
      expect(gaps.left).toBeGreaterThanOrEqual(4);
      expect(gaps.right).toBeGreaterThanOrEqual(12);
    }
  }
});
