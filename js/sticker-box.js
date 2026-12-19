'use strict';

// The sticker box, the folder in the bottom-right corner of sticker play, holds the stickers that aren't on any page of the
// sticker book. Opening it shows every sticker: a tap puts one on the open page, or back in the box if it's there
// already. While a sticker is dragged, the folder turns into a garbage can, which puts it away in the box too. A page has no limit: that's up to the child.

const stickersInBox = () => boardStickers().filter((s) => stickerPage(s.key) === IN_BOX);

// The button looks like a folder of apps: up to four tiny stickers, the ones inside first (the last put away at the
// front), then the newest of the rest.
function renderBoxButton() {
  const all = boardStickers();
  const inside = stickersInBox();
  const rest = all.filter((s) => !inside.includes(s));
  els.boxBtn.hidden = all.length === 0;
  els.boxMini.replaceChildren(...[...inside.reverse(), ...rest.reverse()].slice(0, 4).map((s) => makeStickerArt('', s.emoji)));
}

// ---------- In and out ----------

// Saves where the open page's stickers are now, so they stay put when one comes or goes.
function pinStickers() {
  const spots = loadStickerSpots();
  const W = els.board.clientWidth;
  const H = els.board.clientHeight;
  for (const el of els.board.children) {
    if (!spots[el.dataset.key]) spots[el.dataset.key] = stickerSpot(parseFloat(el.style.left) / W, parseFloat(el.style.top) / H, 1);
  }
  writeStorage(STICKER_SPOTS_KEY, JSON.stringify(spots));
}

function putInBox(key) {
  pinStickers();
  forgetStickerSpots([key]);
  putOnPage(key, IN_BOX);
  saveProgress();
  renderStickers();
  playEffect('stickerDown');
}

// Takes a sticker from the box, or from another page, onto the emptiest spot of the open one.
function takeOut(key) {
  pinStickers();
  const spots = loadStickerSpots();
  spots[key] = emptySpot();
  writeStorage(STICKER_SPOTS_KEY, JSON.stringify(spots));
  putOnPage(key, openPage());
  saveProgress();
  state.stickersToPop = [key];
  renderStickers();
  playEffect('stickerUp');
}

// The place on the open page that's farthest from the stickers already there, above the open box, which covers the
// bottom of the page.
function emptySpot() {
  const taken = [...els.board.children].map((el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
  const room = ({ x, y }) => Math.min(Infinity, ...taken.map((t) => Math.hypot(t.x - x, t.y - y)));
  const { size, layers } = stickerGrid();
  const lowest = els.stickerBox.offsetTop - size / 2; // its resting place, even while it slides up
  const places = layers.flat();
  const inView = places.filter(({ y }) => y <= lowest);
  const choices = inView.length ? inView : places.map(({ x }) => ({ x, y: Math.max(size / 2, lowest) }));
  const best = choices.reduce((a, b) => (room(b) > room(a) ? b : a));
  return stickerSpot(best.x / els.board.clientWidth, best.y / els.board.clientHeight, Date.now());
}

// ---------- The open box ----------

function openStickerBox() {
  renderStickerBox();
  els.stickerBox.showModal();
  els.boxList.scrollTop = 0;
}

// A row for each set with a sticker earned, the open page's first, then prizes and stickers from before sets.
function renderStickerBox() {
  const all = boardStickers();
  const setOf = ({ key }) => (state.progress.words[key] || {}).set || null;
  const rows = STICKER_SETS.map((set) => ({ id: set.id, icon: set.icon, stickers: all.filter((s) => setOf(s) === set.id) }));
  rows.sort((a, b) => (b.id === openPage()) - (a.id === openPage()));
  rows.push({ icon: '⭐', stickers: all.filter((s) => !setOf(s)) });
  els.boxList.replaceChildren(...rows.filter((row) => row.stickers.length).map((row) => {
    const el = make('div', 'box-row');
    el.append(make('span', 'box-row-icon', row.icon), ...row.stickers.map(boxSticker));
    return el;
  }));
}

// A sticker on the open page is faded. One on another page wears that page's icon, since a tap takes it from there.
function boxSticker(sticker) {
  const page = stickerPage(sticker.key);
  const here = page === openPage();
  const button = make('button', `box-sticker${here ? ' here' : ''}`);
  button.dataset.key = sticker.key;
  button.append(makeSticker(sticker));
  let where = 'in the box';
  if (here) where = 'on this page';
  else if (page !== IN_BOX) {
    const set = findSet(page);
    where = `on ${set ? set.name : 'the dots'}`;
    button.append(make('span', 'box-where', set ? set.icon : '⭐'));
  }
  button.setAttribute('aria-label', `${sticker.label === '🏆' ? `Prize ${sticker.emoji}` : sticker.label}, ${where}`);
  button.addEventListener('click', () => {
    if (here) putInBox(sticker.key);
    else takeOut(sticker.key);
    const scrolled = els.boxList.scrollTop;
    renderStickerBox();
    els.boxList.scrollTop = scrolled;
    els.boxList.querySelector(`[data-key="${CSS.escape(sticker.key)}"]`).focus({ preventScroll: true });
  });
  return button;
}
