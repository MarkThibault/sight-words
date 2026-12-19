'use strict';

// The 📦 sticker box, in the bottom-right corner of sticker play. A page of the sticker book holds up to PAGE_STICKERS
// stickers, so they stay big, and the box holds the ones that aren't on any page. Opening it shows every sticker: a tap
// puts one on the open page, or back in the box if it's there already. Dragging a sticker onto 📦 puts it away too.

// A page that already has its share, not counting `key`.
const pageIsFull = (page, key) =>
  boardStickers().filter((s) => s.key !== key && stickerPage(s.key) === page).length >= PAGE_STICKERS;

const stickersInBox = () => boardStickers().filter((s) => stickerPage(s.key) === IN_BOX);

// Saves from before the box can have more on a page than fits (most on the dots, which had every sticker from before
// sets). The extra ones go into the box as the app opens: never the ones the child dragged, as long as they fit, then the
// oldest stay. The same when a turned-off word's sticker comes back to a page filled meanwhile.
function tidyPages() {
  const spots = loadStickerSpots();
  const extra = bookPages().flatMap((page) => boardStickers().filter((s) => stickerPage(s.key) === page)
    .sort((a, b) => Boolean(spots[b.key]) - Boolean(spots[a.key])).slice(PAGE_STICKERS));
  if (!extra.length) return;
  extra.forEach(({ key }) => putOnPage(key, IN_BOX));
  saveProgress();
}

// The count on 📦 is how many stickers are in it. Not red: nothing is waiting to be done.
function renderBoxButton() {
  const inside = stickersInBox().length;
  els.boxBtn.hidden = boardStickers().length === 0;
  els.boxCount.hidden = inside === 0;
  els.boxCount.textContent = inside;
  els.boxBtn.setAttribute('aria-label', inside ? `Sticker box, ${plural(inside, 'sticker')} inside` : 'Sticker box');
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

// Takes a sticker from the box, or from another page, onto an empty spot of the open one. false if there's no room.
function takeOut(key) {
  const page = openPage();
  if (pageIsFull(page, key)) return false;
  pinStickers();
  const spots = loadStickerSpots();
  spots[key] = emptySpot();
  writeStorage(STICKER_SPOTS_KEY, JSON.stringify(spots));
  putOnPage(key, page);
  saveProgress();
  state.stickersToPop = [key];
  renderStickers();
  playEffect('stickerUp');
  return true;
}

// The place on the open page's grid that's farthest from the stickers already there.
function emptySpot() {
  const taken = [...els.board.children].map((el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
  const room = ({ x, y }) => Math.min(Infinity, ...taken.map((t) => Math.hypot(t.x - x, t.y - y)));
  const best = stickerSlots(PAGE_STICKERS).reduce((a, b) => (room(b) > room(a) ? b : a));
  return stickerSpot(best.x / els.board.clientWidth, best.y / els.board.clientHeight, Date.now());
}

// ---------- The open box ----------

let boxNoteTimer = null;

function openStickerBox() {
  els.boxNote.classList.remove('show');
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
    else if (!takeOut(sticker.key)) {
      playEffect('wrong');
      els.boxNote.textContent = 'This page is full! Put one back first.';
      els.boxNote.classList.add('show');
      clearTimeout(boxNoteTimer);
      boxNoteTimer = setTimeout(() => els.boxNote.classList.remove('show'), SCENE_HINT_MS);
      return;
    }
    els.boxNote.classList.remove('show');
    const scrolled = els.boxList.scrollTop;
    renderStickerBox();
    els.boxList.scrollTop = scrolled;
    els.boxList.querySelector(`[data-key="${CSS.escape(sticker.key)}"]`).focus({ preventScroll: true });
  });
  return button;
}
