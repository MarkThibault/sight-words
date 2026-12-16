// Takes the app screenshots that the manifest lists (screenshots/), for install prompts and the app store listing:
// run it with `npm run screenshots` after a change to how the app looks, and look at them before committing.
// It plays the real app in its own fresh browser with made-up progress, so nobody's saved progress is touched.
// It uses 127.0.0.1, where the 🛠️ button is hidden, and hides the 🎙 recorder too.
'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const path = require('path');
const vm = require('vm');
const { chromium } = require('@playwright/test');

const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'screenshots');
const PORT = 8124; // not the usual server's or the tests'
const BASE = `http://127.0.0.1:${PORT}/`;

const WORDS = JSON.parse(fs.readFileSync(path.join(ROOT, 'words.json'), 'utf8'));
const { STICKER_SETS } = vm.runInNewContext(`${fs.readFileSync(path.join(ROOT, 'js', 'config.js'), 'utf8')};({ STICKER_SETS })`);

// Two finished sticker sets (the beach scene showing) and a third started: 12 stars, the last 4 this week. Some play
// history too, so the Grown-up Corner has something in each part: a trophy and its prize sticker, a best time, days
// played, and two words that need practice. Dates count back from today, so "This week" always has them.
const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
const day = (daysAgo) => new Date(now - daysAgo * DAY).toLocaleDateString('en-CA'); // as the app writes days
const SETS = STICKER_SETS.slice(0, 3).flatMap((set) => set.stickers.map((sticker) => ({ sticker, set: set.id }))).slice(0, 12);
const PROGRESS = {
  words: {
    ...Object.fromEntries(SETS.map((s, i) => [WORDS[i], {
      heard: 3, known: true, knownAt: i < 8 ? now - (30 - i) * DAY : now - (11 - i) * DAY / 2, lastSeen: day(1), ...s,
    }])),
    ...Object.fromEntries(WORDS.slice(12, 20).map((word) => [word, { heard: 2, known: false, lastSeen: day(0) }])),
  },
  medals: 14,
  prizes: [{ emoji: '🐶', at: now - 3 * DAY }],
  bestTime: { ms: 252_000, count: WORDS.length }, // a best time only counts for the whole word list
  scenes: ['beach', 'space'],
  scene: 'beach',
  daysPlayed: [day(5), day(3), day(2), day(1), day(0)],
};
// Mixed up with another word in Listen & tap, or missed in Build the word
PROGRESS.words[WORDS[12]].tries = [WORDS[14], 1, WORDS[14], 0, 1];
PROGRESS.words[WORDS[15]].tries = [0, 1, 0, WORDS[16]];

// Each screenshot's file name, a narrow (phone) or wide (tablet) shape, and what to do before taking it.
// The sizes fit the app store: no side more than twice the other.
const SIZES = {
  narrow: { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 }, // 1080x1920
  wide: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 }, // 1920x1080
};
const SHOTS = [
  { name: 'home', show: async () => {} },
  { name: 'reading', show: async (page) => {
    // A round starts on a random word, which can be a late one like "black". Start again until it's one of the
    // next words to learn, so the picture shows an early word.
    const early = WORDS.slice(12, 16);
    for (let tries = 0; ; tries++) {
      await page.locator('#start-btn').click();
      await page.locator('#word').waitFor();
      if (early.includes(await page.locator('#word').textContent())) break;
      if (tries > 40) throw new Error('No round started on an early word');
      await page.locator('#home-btn').click();
      await page.locator('#start-btn:enabled').waitFor();
    }
  } },
  { name: 'listen', show: async (page) => {
    await page.locator('#listen-btn').click();
    await page.locator('#listen-choices button').first().waitFor();
  } },
  { name: 'grownups', show: async (page) => { // the Grown-up Corner opens after holding ⚙️
    const box = await page.locator('#settings-btn').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(1000);
    await page.mouse.up();
    await page.locator('#parent-panel').waitFor();
  } },
];

async function main() {
  const server = spawn(process.platform === 'win32' ? 'python' : 'python3', ['serve.py', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
  const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : 'chrome' });
  try {
    for (let tries = 0; ; tries++) { // wait for the server to take connections
      const up = await new Promise((resolve) => {
        const socket = net.connect(PORT, '127.0.0.1', () => { socket.end(); resolve(true); }).on('error', () => resolve(false));
      });
      if (up) break;
      if (tries > 50) throw new Error('The server did not start');
      await new Promise((r) => setTimeout(r, 200));
    }
    fs.mkdirSync(OUT, { recursive: true });
    for (const [form, size] of Object.entries(SIZES)) {
      for (const shot of SHOTS) {
        const context = await browser.newContext({ ...size, serviceWorkers: 'block' });
        const page = await context.newPage();
        await page.addInitScript((progress) => {
          if (sessionStorage.getItem('shots.seeded')) return;
          sessionStorage.setItem('shots.seeded', '1');
          localStorage.setItem('sightWords.grownupTipSeen.v1', '1');
          localStorage.setItem('sightWords.stickerSeed.v1', '7');
          localStorage.setItem('sightWords.progress.v1', JSON.stringify(progress));
        }, PROGRESS);
        await page.goto(BASE);
        await page.locator('#start-btn:enabled').waitFor();
        await page.evaluate(() => document.fonts.ready);
        // The local server turns on the sound recorder (🎙), which people who install the app never see
        await page.addStyleTag({ content: '#recorder-btn { display: none !important; }' });
        await shot.show(page);
        await page.waitForTimeout(1500); // let animations settle
        const file = path.join(OUT, `${form}-${shot.name}.png`);
        await page.screenshot({ path: file });
        console.log(path.relative(ROOT, file));
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.kill();
  }
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
