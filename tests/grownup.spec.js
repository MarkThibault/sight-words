// The Grown-up corner: a full-screen page that opens on Progress, with tabs for its pages on every screen.
'use strict';

const { test, expect, WORDS, STICKER_SETS, NEXT_WORDS, openApp, savedProgress, starred, exactly, panelRow, openGrownupCorner, openCornerPage, artOf } = require('./helpers');

const isPhone = (page) => page.viewportSize().width <= 600;

test('it opens on Progress, with the star count and the next words to learn', async ({ page }) => {
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 3)), medals: 4 } });
  await openGrownupCorner(page);

  await expect(page.locator('#page-progress')).toBeVisible();
  await expect(page.locator('#page-words')).toBeHidden();
  await expect(page.locator('.gc-tile').first()).toHaveText(`⭐ 3of ${WORDS.length} words have a star`);
  await expect(page.locator('#progress-tiles')).toContainText('4 medals');
  await expect(page.locator('#next-words .gc-word')).toHaveText(WORDS.slice(3, 3 + NEXT_WORDS));
});

test('the Words page lists every word, and its buttons show only the words with a star, still learning or off', async ({ page }) => {
  const off = WORDS[5];
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 3)) }, offWords: [off] });
  await openGrownupCorner(page, 'words');

  const rows = page.locator('#panel-list li');
  await expect(rows).toHaveCount(WORDS.length);
  await page.locator('#word-filters .chip', { hasText: 'Has a star' }).click();
  await expect(rows.locator('.panel-word')).toHaveText(WORDS.slice(0, 3));
  await page.locator('#word-filters .chip', { hasText: 'Learning' }).click();
  await expect(rows).toHaveCount(WORDS.length - 4);
  await page.locator('#word-filters .chip', { hasText: 'Turned off' }).click();
  await expect(rows.locator('.panel-word')).toHaveText([exactly(off)]);
  // still under its group of ten, which still counts the whole group's stars
  await expect(page.locator('#panel-list .word-group-title')).toHaveText(['Words 1–10']);
  await expect(page.locator('#panel-list .word-group-goal')).toHaveText(['⭐ 3 of 10']);
});

test('the Words page lists the words in groups of ten, each with its stars so far, in tiles of at most two columns', async ({ page }) => {
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 3)) } });
  await openGrownupCorner(page, 'words');

  // A group for every ten words, in learning order, and the last one may be shorter
  const groups = Math.ceil(WORDS.length / 10);
  await expect(page.locator('#panel-list .word-group')).toHaveCount(groups);
  const last = WORDS.length - (groups - 1) * 10;
  const lastFirst = (groups - 1) * 10 + 1;
  await expect(page.locator('#panel-list .word-group-title').last())
    .toHaveText(last === 1 ? `Word ${lastFirst}` : `Words ${lastFirst}–${WORDS.length}`);
  const first = page.locator('#panel-list .word-group').first();
  await expect(first.locator('.word-group-title')).toHaveText('Words 1–10');
  await expect(first.locator('.word-group-goal')).toHaveText('⭐ 3 of 10');
  await expect(first.locator('.panel-word')).toHaveText(WORDS.slice(0, 10).map(exactly));

  // Each tile: the word, then its sticker circle and its switch, named by the word
  const row = first.locator('li').first();
  await expect(row.locator('.sticker-btn .sticker-picture')).toBeVisible(); // the word's sticker, since it has a star
  await expect(row.locator(':scope > :last-child')).toHaveClass(/word-switch/);
  await expect(row.getByRole('switch', { name: WORDS[0], exact: true })).toBeVisible();
  await expect(first.locator('li').nth(4).locator('.sticker-btn')).toHaveAccessibleName(`Give ${WORDS[4]} a sticker`);

  // Everything fits inside the page, down to a 360 px phone, in two columns at most (one on a phone)
  const layout = () => page.evaluate(() => {
    const card = document.getElementById('page-words').getBoundingClientRect();
    const rows = [...document.querySelectorAll('#panel-list li')];
    return {
      fits: rows.every((li) => li.scrollWidth <= li.clientWidth && li.getBoundingClientRect().right <= card.right
        && li.getBoundingClientRect().left >= card.left),
      columns: new Set(rows.map((li) => Math.round(li.getBoundingClientRect().left))).size,
    };
  });
  let { fits, columns } = await layout();
  expect(fits).toBe(true);
  expect(columns).toBe(isPhone(page) ? 1 : 2);
  if (isPhone(page)) {
    await page.setViewportSize({ width: 360, height: 740 });
    ({ fits, columns } = await layout());
    expect(fits).toBe(true);
  } else {
    await page.setViewportSize({ width: 1600, height: 900 }); // a wide desktop still has two columns
    ({ columns } = await layout());
    expect(columns).toBe(2);
  }
});

test('the sticker circle and the switch each say what they just did, for a moment', async ({ page }) => {
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 1)) } });
  await openGrownupCorner(page, 'words');
  const message = page.locator('#gc-toast');

  await panelRow(page, WORDS[1]).locator('.sticker-btn').click();
  const [sticker] = await artOf(panelRow(page, WORDS[1]).locator('.sticker-btn'));
  await expect(message).toHaveText(`Gave “${WORDS[1]}” the  sticker`); // its picture sits in the gap
  expect(await artOf(message)).toEqual([sticker]);
  await expect(message).toHaveClass(/show/);
  await panelRow(page, WORDS[1]).locator('.sticker-btn').click();
  await expect(message).toHaveText(`Took the  sticker away from “${WORDS[1]}”`);
  expect(await artOf(message)).toEqual([sticker]);

  await panelRow(page, WORDS[2]).locator('.word-switch').click();
  await expect(message).toHaveText(`“${WORDS[2]}” is off: it's skipped in practice`);
  await panelRow(page, WORDS[2]).locator('.word-switch').click();
  await expect(message).toHaveText(`“${WORDS[2]}” is back on`);
  await expect(message).not.toHaveClass(/show/, { timeout: 5_000 }); // and it goes by itself
});

test('the tabs work as tabs: linked to their pages, and the arrow keys move between them', async ({ page }) => {
  await openApp(page);
  await openGrownupCorner(page);

  // Each tab names the page it shows, and each page is named by its tab
  for (const name of ['progress', 'words', 'settings', 'guide']) {
    const tab = page.locator(`.gc-tab[data-page="${name}"]`);
    await expect(tab).toHaveAttribute('aria-controls', `page-${name}`);
    await expect(page.locator(`#page-${name}`)).toHaveAttribute('aria-labelledby', await tab.getAttribute('id'));
  }
  // Only the page shown is in the Tab key's order; the arrows move between them
  const selected = page.locator('.gc-tab[aria-selected="true"]');
  await expect(selected).toHaveAttribute('data-page', 'progress');
  await expect(page.locator('.gc-tab[tabindex="0"]')).toHaveCount(1);
  await selected.focus();
  await page.keyboard.press('ArrowRight');
  await expect(selected).toHaveAttribute('data-page', 'words');
  await expect(selected).toBeFocused();
  await expect(page.locator('#page-words')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft'); // past the first, round to the last
  await expect(selected).toHaveAttribute('data-page', 'guide');
  await expect(page.locator('#page-guide')).toBeVisible();
  await page.keyboard.press('Home');
  await expect(selected).toHaveAttribute('data-page', 'progress');
  await page.keyboard.press('End');
  await expect(selected).toHaveAttribute('data-page', 'guide');
  await expect(page.locator('.gc-tab[tabindex="0"]')).toHaveAttribute('data-page', 'guide');
});

test('every screen switches pages with the tabs, which fit without scrolling sideways, and there are no page titles', async ({ page }) => {
  await openApp(page);
  await openGrownupCorner(page);
  await expect(page.locator('.gc-tabs')).toBeVisible();
  await expect(page.locator('#gc-menu-btn')).toHaveCount(0); // no ☰ menu on phones any more
  await expect(page.locator('#gc-page-title')).toHaveCount(0); // the white tab shows the page

  // All four tabs fit on the screen, down to a narrow 320 px phone
  const fits = () => page.evaluate(() => {
    const track = document.querySelector('.gc-tabs');
    return track.scrollWidth <= track.clientWidth
      && [...track.querySelectorAll('.gc-tab')].every((tab) => {
        const box = tab.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth;
      });
  });
  expect(await fits()).toBe(true);
  if (isPhone(page)) {
    await page.setViewportSize({ width: 320, height: 640 });
    expect(await fits()).toBe(true);
  }

  // A tab shows its page, and back then closes the corner
  await openCornerPage(page, 'guide');
  await expect(page.locator('.gc-tab[data-page="guide"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#page-progress')).toBeHidden();
  await page.goBack({ waitUntil: 'commit' });
  await expect(page.locator('#parent-panel')).toBeHidden();
});

test('the Progress tiles keep each big number on one line, even with every word starred', async ({ page }) => {
  // every word starred and heard: the longest numbers the tiles show
  // with every scene already unlocked, so no "set complete!" celebration is in the way
  await openApp(page, { progress: { words: starred(WORDS), scenes: STICKER_SETS.map((set) => set.id) } });
  await openGrownupCorner(page);
  const sizes = isPhone(page) ? [[390, 844], [360, 740]] : [[1024, 768], [1600, 900]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const tiles = await page.evaluate(() => [...document.querySelectorAll('.gc-tile b')].map((b) => ({
      text: b.textContent,
      lines: Math.round(b.getBoundingClientRect().height / parseFloat(getComputedStyle(b).lineHeight)),
      fits: b.scrollWidth <= b.clientWidth,
    })));
    expect(tiles[0].text).toBe(`⭐ ${WORDS.length}`);
    for (const tile of tiles) expect(tile, `${width} px: ${tile.text}`).toEqual({ text: tile.text, lines: 1, fits: true });
  }
});

test('on a big screen, the Corner sits in a centered column no wider than the recorder page', async ({ page }) => {
  test.skip(isPhone(page), 'a desktop size');
  await page.setViewportSize({ width: 1600, height: 900 });
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 3)) } });
  await openGrownupCorner(page);
  const MAX = 900; // the recorder page's width (recorder.css)
  for (const name of ['progress', 'words', 'settings', 'guide']) {
    await openCornerPage(page, name);
    const box = await page.evaluate((n) => {
      const rect = (sel) => document.querySelector(sel).getBoundingClientRect();
      return { title: rect('#parent-panel h2'), back: rect('#parent-panel .gc-back'), tabs: rect('#parent-panel .gc-tabs'),
        page: rect(`#page-${n}`), width: innerWidth };
    }, name);
    const left = box.title.left;
    const right = box.back.right;
    expect(right - left, name).toBeLessThanOrEqual(MAX + 1);
    expect(Math.abs(left - (box.width - right)), `${name}: centered`).toBeLessThanOrEqual(2);
    expect(Math.abs(box.tabs.left - left), `${name}: tabs line up`).toBeLessThanOrEqual(1);
    expect(Math.abs(box.page.left - left), `${name}: page lines up`).toBeLessThanOrEqual(1);
    expect(box.page.right, name).toBeLessThanOrEqual(right + 1);
  }
});

test('Reset all progress asks in a pop-up over the Settings page, which Keep everything or back closes', async ({ page }) => {
  await openApp(page, { progress: { words: starred(WORDS.slice(0, 2)) } });
  await openGrownupCorner(page, 'settings');

  const question = page.locator('#reset-confirm');
  await page.locator('#reset-btn').click();
  await expect(question).toBeVisible();
  expect(await question.evaluate((el) => el.tagName === 'DIALOG' && el.matches(':modal'))).toBe(true);
  await expect(page.locator('#page-settings')).toBeVisible(); // still there behind it
  await expect(page.locator('#reset-cancel')).toBeFocused(); // the safe answer comes first

  await page.locator('#reset-cancel').click();
  await expect(question).toBeHidden();
  await page.locator('#reset-btn').click();
  await page.goBack({ waitUntil: 'commit' });
  await expect(question).toBeHidden();
  await expect(page.locator('#parent-panel')).toBeVisible(); // back closed only the question
  const withStars = async () => Object.values((await savedProgress(page)).words).filter((w) => w.known).length;
  expect(await withStars()).toBe(2);

  await page.locator('#reset-btn').click();
  await page.locator('#reset-yes').click();
  await expect(question).toBeHidden();
  await expect(page.locator('#parent-panel')).toBeVisible();
  expect(await withStars()).toBe(0);
});

// Midnight on the Sunday `weeksAgo` weeks back, as the app counts weeks, and a date as the app saves it.
function sunday(weeksAgo) {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() - day.getDay() - 7 * weeksAgo);
  return day;
}
const dateOf = (day) => day.toLocaleDateString('en-CA');

test('This week shows the days played and the new stars, and ‹ shows last week', async ({ page }) => {
  const lastSunday = sunday(1);
  const words = starred([WORDS[0], WORDS[1], WORDS[2]], (word, i) => ({
    knownAt: [sunday(3).getTime(), lastSunday.getTime() + 3_600_000, Date.now()][i], // weeks ago, last week, now
  }));
  await openApp(page, { progress: { words, daysPlayed: [dateOf(lastSunday), dateOf(new Date())] } });
  await openGrownupCorner(page);

  await expect(page.locator('#week-title')).toHaveText('📅 This week');
  await expect(page.locator('#week-days .week-day')).toHaveCount(7);
  await expect(page.locator('#week-days .played')).toHaveCount(1);
  await expect(page.locator('#week-days .today')).toHaveClass(/played/);
  await expect(page.locator('#week-played')).toHaveText('Played on 1 day');
  await expect(page.locator('#week-stars .gc-word')).toHaveText([WORDS[2]]);
  await expect(page.locator('#week-next')).toBeDisabled();

  await page.locator('#week-prev').click();
  await expect(page.locator('#week-title')).toHaveText('📅 Last week');
  await expect(page.locator('#week-days .played')).toHaveCount(1);
  await expect(page.locator('#week-days .week-day').first()).toHaveClass(/played/);
  await expect(page.locator('#week-days .week-day').first()).toHaveAttribute('title', 'Sunday: played'); // weeks start on Sunday
  await expect(page.locator('#week-stars .gc-word')).toHaveText([WORDS[1]]);
  await expect(page.locator('#week-prev')).toBeDisabled();
  await page.locator('#week-next').click();
  await expect(page.locator('#week-title')).toHaveText('📅 This week');

  // A star given on the Words page is the grown-up's, so it isn't a new star for the child
  await openCornerPage(page, 'words');
  await panelRow(page, WORDS[3]).locator('.sticker-btn').click();
  await openCornerPage(page, 'progress');
  await expect(page.locator('#week-stars .gc-word')).toHaveText([WORDS[2]]);
});

test('starting a round or game saves today as a day played, even when it is left early, keeping only this week and last', async ({ page }) => {
  const old = dateOf(sunday(2));
  const lastWeek = dateOf(sunday(1));
  await openApp(page, { progress: { words: {}, daysPlayed: [old, lastWeek] } });
  await page.locator('#start-btn').click();
  await page.locator('#home-btn').click(); // left before the end
  expect((await savedProgress(page)).daysPlayed).toEqual([lastWeek, dateOf(new Date())]);

  // A game started on a new day counts too
  await page.evaluate(() => { state.progress.daysPlayed = []; });
  await page.locator('#listen-btn').click();
  await expect(page.locator('#listen')).toBeVisible();
  expect((await savedProgress(page)).daysPlayed).toEqual([dateOf(new Date())]);
});

test('the Guide opens with a short Start here for busy grown-ups', async ({ page }) => {
  await openApp(page);
  await openGrownupCorner(page, 'guide');
  const start = page.locator('#page-guide > :first-child');
  await expect(start).toHaveClass(/guide-start/);
  await expect(start.locator('h4')).toHaveText('👋 Start here');
  await expect(start.locator('li')).toHaveCount(4);
  await expect(start).toContainText('Let\'s Read');
  await expect(start).toContainText('Needs practice');
  await expect(start).toContainText('Save a copy');
  await expect(start).toContainText('each page');
});

test('the Grown-up corner always opens at the top, even if it was closed scrolled down', async ({ page }) => {
  await openApp(page);
  const scrolled = () => page.evaluate(() => els.panelBody.scrollTop);
  await openGrownupCorner(page, 'words');
  await page.evaluate(() => { els.panelBody.scrollTop = 300; });
  expect(await scrolled()).toBe(300);
  await page.goBack({ waitUntil: 'commit' });
  await expect(page.locator('#parent-panel')).toBeHidden();
  await openGrownupCorner(page);
  expect(await scrolled()).toBe(0);
  await page.locator('.gc-tab[data-page="words"]').click();
  expect(await scrolled()).toBe(0);
});
