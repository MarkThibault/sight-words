'use strict';

// Stickers: drawing them, scattering them on the home screen, dragging them around, and flying a new one home.

// A word's sticker, as the board draws it.
const wordSticker = (word) => ({ key: word, emoji: stickerFor(word), label: word, at: stats(word).knownAt });

// Every sticker earned, oldest first: word stickers (from stars) and prize stickers (from trophies, with a 🏆 tag).
// Oldest first, so stickers stay put as new ones are added.
function boardStickers() {
  const prizes = prizeStickers().map((p, i) => ({ key: `prize-${i}`, emoji: p.emoji, label: '🏆', at: p.at }));
  return [...knownWords().map(wordSticker), ...prizes].sort((a, b) => a.at - b.at);
}

// The ones on the open page of the sticker book.
const pageStickers = () => boardStickers().filter((sticker) => stickerPage(sticker.key) === openPage());

function makeSticker({ key, emoji, label: text }) {
  const h = hash(key);
  const el = make('div', 'sticker');
  el.append(makeStickerArt('sticker-art', emoji), make('span', 'sticker-word', text));
  el.style.setProperty('--c', STICKER_COLORS[h % STICKER_COLORS.length]);
  el.style.setProperty('--r', `${(h % 31) - 15}deg`);
  return el;
}

function renderStickers() {
  renderBoxButton();
  const stickers = pageStickers();
  // New stickers wait inside the 🐵/🙈 switch until sticker play opens. They keep their spots, so nothing moves when they appear.
  const waiting = state.playing ? [] : waitingStickers();

  els.board.replaceChildren();
  if (stickers.length === 0) return;

  const slots = stickerSlots(stickers.length);
  els.board.style.setProperty('--s', `${slots.size}px`);
  const spots = loadStickerSpots();
  const W = els.board.clientWidth;
  const H = els.board.clientHeight;
  // Stickers that were dragged go on top, the most recently moved last.
  const order = stickers.map((sticker, i) => ({ sticker, i, spot: spots[sticker.key] }))
    .sort((a, b) => (a.spot ? a.spot[2] : 0) - (b.spot ? b.spot[2] : 0));
  order.forEach(({ sticker, i, spot }) => {
    if (waiting.includes(sticker.key)) return;
    const el = makeSticker(sticker);
    el.dataset.key = sticker.key;
    el.style.left = `${spot ? spot[0] * W : slots[i].x}px`;
    el.style.top = `${spot ? spot[1] * H : slots[i].y}px`;
    makeDraggable(el, sticker.key);
    const popIndex = state.stickersToPop.indexOf(sticker.key);
    if (popIndex >= 0) {
      el.classList.add('pop');
      el.style.animationDelay = `${0.25 + popIndex * 0.15}s`;
    }
    els.board.append(el);
  });
  state.stickersToPop = [];
}

// ---------- Waiting inside the 🐵/🙈 switch ----------
// Stickers earned outside sticker play fly into the switch and wait there, saved, until it's next opened. A scene just
// unlocked gets its "set complete!" celebration, which shrinks into the switch, and is counted on 🖼️ until the scene
// tray is opened.

// The waiting stickers the child still has (a grown-up may have taken one away since).
function waitingStickers() {
  const keys = new Set(boardStickers().map((s) => s.key));
  return stickersToSee().filter((key) => keys.has(key));
}

// Sticker play just opened: the stickers already there stay put, the waiting ones pop onto the open page,
// and anything still to fly in is already there. If a waiting sticker finished a set, the book opens at that set's page
// and all its stickers pop out.
function openStickersToSee() {
  clearTimeout(flyInTimer);
  state.stickersToFly = [];
  state.scenesToFly = [];
  const waiting = waitingStickers();
  delete state.progress.stickersToSee;
  const newPage = waiting.map(ownPage).filter(Boolean).pop();
  const turned = newPage && newPage !== openPage();
  if (turned) showPage(newPage);
  waiting.forEach(putNewSticker);
  saveProgress();
  state.stickersToPop = turned ? pageStickers().map((sticker) => sticker.key) : waiting;
  renderStickers();
}

// A new sticker goes on the open page, unless it belongs on a page of its own. Saved by the caller.
const putNewSticker = (key) => putOnPage(key, ownPage(key) || openPage());

// Draws the stickers again, with the ones already on the board gliding from where they were to their new spots and size.
function glideStickers() {
  const middle = (el) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };
  const oldSize = parseFloat(els.board.style.getPropertyValue('--s'));
  const before = new Map([...els.board.children].map((el) => [el.dataset.key, middle(el)]));
  renderStickers();
  if (reduceMotion) return;
  const resize = oldSize / parseFloat(els.board.style.getPropertyValue('--s'));
  for (const el of els.board.children) {
    const from = before.get(el.dataset.key);
    if (!from || el.classList.contains('pop')) continue;
    const to = middle(el);
    el.animate([{ translate: `${from.x - to.x}px ${from.y - to.y}px`, scale: resize }, { translate: '0 0', scale: 1 }],
      { id: 'glide', duration: STICKER_GLIDE_MS, easing: 'ease-in-out' });
  }
}

let flyInTimer = null;
let inTheAir = 0;

// Stickers and scenes on their way in, which the switch's red bubble doesn't count until they land.
const stillToLand = () => state.stickersToFly.length + state.scenesToFly.length + inTheAir;

// Runs each time the home screen is drawn: what was earned since flies in once the screen has settled.
function flyInSoon() {
  clearTimeout(flyInTimer);
  if (state.stickersToFly.length || state.scenesToFly.length) flyInTimer = setTimeout(flyNextIn, FLY_IN_DELAY_MS);
}

// One at a time, stickers first. Waits for the next visit to the home screen if something else is open.
function flyNextIn() {
  if (homeIsBusy() || state.playing) return;
  if (state.stickersToFly.length) {
    const key = state.stickersToFly.shift();
    const sticker = boardStickers().find((s) => s.key === key);
    if (sticker) {
      const el = makeSticker(sticker);
      el.classList.add('flying');
      el.style.setProperty('--s', '130px');
      flyIntoSwitch(el, 'stickerDown');
    }
  } else if (state.scenesToFly.length) {
    // "Set complete!" waits for the stickers to land, and anything after it waits for it to finish
    if (inTheAir) {
      flyInTimer = setTimeout(flyNextIn, FLY_IN_GAP_MS);
      return;
    }
    const set = findSet(state.scenesToFly.shift());
    if (set) {
      inTheAir += 1;
      renderPlayBadge();
      celebrateScene(set, () => {
        inTheAir -= 1;
        playAnim(els.playToggle, 'wiggle');
        renderPlayBadge();
        if (state.stickersToFly.length || state.scenesToFly.length) flyInTimer = setTimeout(flyNextIn, FLY_IN_GAP_MS);
      });
      return;
    }
  }
  renderPlayBadge();
  if (state.stickersToFly.length || state.scenesToFly.length) flyInTimer = setTimeout(flyNextIn, FLY_IN_GAP_MS);
}

// It pops up in the middle of the home screen, flies into the switch, and the switch wiggles as the count goes up.
function flyIntoSwitch(el, landSound) {
  inTheAir += 1;
  flyInto(el, els.stickerHint, els.playToggle, { duration: 1200, endScale: 0.25 }, () => {
    inTheAir -= 1;
    playAnim(els.playToggle, 'wiggle');
    if (landSound) playEffect(landSound);
    renderPlayBadge();
  });
}

// Every place a sticker can go on the open page: a grid of sticker-sized cells, skipping cells behind sticker play's
// buttons. It's the same grid whether sticker play is on or not, so stickers never move when it opens or closes: the
// title just covers the middle. When the cells run out, stickers start to overlap rather than shrink: the next places
// are between the cells, where they cover each other least.
function stickerGrid() {
  const W = els.board.clientWidth;
  const H = els.board.clientHeight;
  const origin = els.home.getBoundingClientRect(); // not the board, which slides as a page turns
  const blockers = blockerRects();
  const size = Math.min(STICKER_SIZE.max, Math.max(STICKER_SIZE.min, Math.min(W, H) * STICKER_SIZE.share));
  const cell = size * 1.25;
  const cols = Math.max(1, Math.floor(W / cell));
  const rows = Math.max(1, Math.floor(H / cell));
  const padX = (W - cols * cell) / 2;
  const padY = (H - rows * cell) / 2;
  const isFree = ({ x, y }) => !blockers.some((b) =>
    x + size / 2 > b.left - origin.left && x - size / 2 < b.right - origin.left &&
    y + size / 2 > b.top - origin.top && y - size / 2 < b.bottom - origin.top);
  // The cells themselves first, then the corners where four of them meet, then the middles of their sides
  const layers = [[0, 0], [0.5, 0.5], [0.5, 0], [0, 0.5]].map(([right, down]) => {
    const places = [];
    for (let r = 0; r + down <= rows - 1; r++) {
      for (let c = 0; c + right <= cols - 1; c++) places.push({ x: padX + (c + 0.5 + right) * cell, y: padY + (r + 0.5 + down) * cell });
    }
    return places.filter(isFree);
  }).filter((places) => places.length);
  return { size, cell, layers: layers.length ? layers : [[{ x: W / 2, y: H / 2 }]] }; // a screen too small for any
}

// Where `count` stickers go on the open page. Places are taken in a fixed random order, so stickers stay put as more
// are added (🎲 picks a new order).
function stickerSlots(count) {
  const { size, cell, layers } = stickerGrid();
  const rand = mulberry32(pageSeed(openPage()));
  const order = layers.flatMap((places) => shuffle(places, rand));
  const slots = Array.from({ length: count }, (_, i) => {
    const p = order[i % order.length];
    return { x: p.x + (rand() - 0.5) * cell * 0.2, y: p.y + (rand() - 0.5) * cell * 0.2 };
  });
  slots.size = size;
  return slots;
}

// Which random grid a page is laid out on. Saved as { all: 7, beach: 1234 }: 🎲 picks a new one for the open page, and
// the others stay as they are. Before the sticker book it was one number for every sticker, which still works as `all`.
function loadStickerSeeds() {
  try {
    const seeds = JSON.parse(readStorage(STICKER_SEED_KEY));
    if (typeof seeds === 'number') return { all: seeds };
    if (seeds && typeof seeds === 'object') return seeds;
  } catch (e) { /* corrupt: back to the usual grids */ }
  return {};
}

function pageSeed(page) {
  const seeds = loadStickerSeeds();
  return seeds[page] || ((seeds.all || 7) ^ (page === DOTS_PAGE ? 0 : hash(page))); // so no two pages look the same
}

// Sticker play's own buttons, which stickers stay out from behind. The rest of the home screen is hidden there.
function blockerRects() {
  return [els.playToggle, els.trophyBtn, els.shuffleBtn, els.scenesBtn, els.pageTurner, els.boxBtn]
    .filter((el) => !el.hidden).map(restingRect);
}

// Where an element sits without its slide (its CSS translate). Outside sticker play, 🏆 🎲 and 🖼️ are slid away
// behind the 🐵/🙈 switch, but stickers have to stay clear of the spot they slide out to.
function restingRect(el) {
  const rect = el.getBoundingClientRect();
  const slide = getComputedStyle(el).translate;
  const [x, y = 0] = slide === 'none' ? [0, 0] : slide.split(' ').map(parseFloat);
  return { left: rect.left - x, right: rect.right - x, top: rect.top - y, bottom: rect.bottom - y };
}

// ---------- Dragging ----------
// Saved as { key: [x, y, when] }, with x and y as fractions of the screen so they fit any screen size.
// The key is the word, or "prize-0", "prize-1"… for prize stickers. A sticker is on one page at a time, so each page
// remembers its own.

function loadStickerSpots() {
  try {
    const spots = JSON.parse(readStorage(STICKER_SPOTS_KEY));
    if (spots && typeof spots === 'object') return spots;
  } catch (e) { /* corrupt: back to the usual layout */ }
  return {};
}

const stickerSpot = (x, y, when) => [+x.toFixed(4), +y.toFixed(4), when];

function forgetStickerSpots(keys) {
  const spots = loadStickerSpots();
  keys.forEach((key) => delete spots[key]);
  writeStorage(STICKER_SPOTS_KEY, Object.keys(spots).length ? JSON.stringify(spots) : null);
}

// The finger is over the garbage can, so letting go puts the sticker away.
function overBox(e) {
  const box = els.boxBtn.getBoundingClientRect();
  return e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
}

function makeDraggable(el, key) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || !state.playing) return; // stickers only move in sticker play
    e.preventDefault();
    const board = els.home.getBoundingClientRect(); // the same place and size, but never sliding
    const glide = el.getAnimations().find((anim) => anim.id === 'glide');
    if (glide) { // caught on its way to a new spot: it stays under the finger
      const rect = el.getBoundingClientRect();
      el.style.left = `${rect.left + rect.width / 2 - board.left}px`;
      el.style.top = `${rect.top + rect.height / 2 - board.top}px`;
      glide.cancel();
    }
    const start = { x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
    const grab = { x: e.clientX - board.left - start.x, y: e.clientY - board.top - start.y };
    let moved = false;
    els.board.append(el); // on top of the others (before capturing: moving it would drop the capture)
    el.setPointerCapture(e.pointerId);
    el.classList.remove('pop');
    el.classList.add('dragging');

    const move = (ev) => {
      const x = Math.min(board.width, Math.max(0, ev.clientX - board.left - grab.x));
      const y = Math.min(board.height, Math.max(0, ev.clientY - board.top - grab.y));
      if (!moved && Math.hypot(x - start.x, y - start.y) > 4) {
        moved = true;
        els.boxBtn.classList.add('bin');
        playEffect('stickerUp'); // only once it's really lifted, so a tap stays quiet
      }
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      els.boxBtn.classList.toggle('open', overBox(ev));
    };
    const drop = (ev) => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', drop);
      el.removeEventListener('pointercancel', drop);
      el.classList.remove('dragging');
      els.boxBtn.classList.remove('open', 'bin');
      if (!moved) return;
      if (ev.type === 'pointerup' && overBox(ev)) {
        putInBox(key);
        playAnim(els.boxBtn, 'wiggle');
        return;
      }
      playEffect('stickerDown');
      const x = parseFloat(el.style.left);
      const y = parseFloat(el.style.top);
      const spots = loadStickerSpots();
      spots[key] = stickerSpot(x / board.width, y / board.height, Date.now());
      writeStorage(STICKER_SPOTS_KEY, JSON.stringify(spots));
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
  });
}

// Forgets where the open page's stickers were dragged and slides them onto a new random grid. The other pages stay as
// they are. On an empty page there's nothing to mix up, so the sticker folder wiggles instead, as a hint to take some out,
// or the 🐵/🙈 switch before the first sticker, as a hint to go back and read.
function shuffleStickers() {
  const stickers = pageStickers();
  if (stickers.length === 0) {
    playAnim(els.boxBtn.hidden ? els.playToggle : els.boxBtn, 'wiggle');
    return;
  }
  forgetStickerSpots(stickers.map((sticker) => sticker.key));
  const seed = 1 + Math.floor(Math.random() * 1e9);
  writeStorage(STICKER_SEED_KEY, JSON.stringify({ ...loadStickerSeeds(), [openPage()]: seed }));
  glideStickers();
  playEffect('diceRoll');
  playAnim(els.shuffleDie, 'roll');
  playAnim(els.shuffleShadow, 'roll-shadow');
}

// "I know it!" gave a star: a "New sticker!" card with the sticker and its word pops up over the word card, holds,
// then shrinks into the 🏠 button, which wiggles. Without motion (the device's "reduce motion" setting) it fades in and
// out where it is instead. `landed` runs once it's gone.
function showNewSticker(word, landed) {
  const sticker = makeSticker(wordSticker(word));
  const card = make('div', 'new-sticker-card');
  card.setAttribute('role', 'status');
  card.append(make('h2', '', 'New sticker!'), sticker);

  const pop = NEW_STICKER_POP_MS;
  const hold = NEW_STICKER_HOLD_MS;
  const total = pop + hold + NEW_STICKER_FLY_MS;
  const a = els.card.getBoundingClientRect();
  const b = els.homeBtn.getBoundingClientRect();
  const from = { left: `${a.left + a.width / 2}px`, top: `${a.top + a.height / 2}px` };
  const to = { left: `${b.left + b.width / 2}px`, top: `${b.top + b.height / 2}px` };
  Object.assign(card.style, from);
  document.body.append(card);

  const keyframes = reduceMotion
    ? [{ opacity: 0 }, { opacity: 1, offset: pop / total }, { opacity: 1, offset: (pop + hold) / total }, { opacity: 0 }]
    : [
      { ...from, scale: 0, rotate: '-20deg', easing: 'ease-out' },
      { ...from, scale: 1.08, rotate: '0deg', offset: (pop * 0.7) / total, easing: 'ease-in-out' },
      { ...from, scale: 1, offset: pop / total },
      { ...from, scale: 1, offset: (pop + hold) / total, easing: 'ease-in' },
      { ...to, scale: 0.12 },
    ];
  card.animate(keyframes, { duration: total }).onfinish = () => {
    card.remove();
    if (!reduceMotion) playAnim(els.homeBtn, 'wiggle');
    landed();
  };
}
