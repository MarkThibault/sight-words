'use strict';

// The developer page of stickers and scenes (stickers.html): every scene with its set, drawn by the app's own code, for
// checking how they look together. It only shows things, and never reads or changes saved progress.

const SHAPES = { tablet: { width: 1024, height: 768 }, phone: { width: 390, height: 844 } }; // screens to draw scenes for
let shape = 'tablet';
let onScene = false;

// A scene as it looks on that screen, shrunk to fit its card, with its stickers at the biggest size they'd be there
// (the size in stickerSlots in js/stickers.js).
function scenePicture(set) {
  const { width, height } = SHAPES[shape];
  const picture = make('div', 'picture');
  picture.style.aspectRatio = `${width} / ${height}`;
  picture.style.backgroundImage = sceneArt(set.id, width, height);
  picture.style.containerType = 'inline-size'; // so sizes can be a share of its width (cqw)
  const size = Math.min(150, Math.max(70, Math.min(width, height) / 5));
  set.stickers.forEach((emoji, i) => {
    const art = makeStickerArt('art', emoji);
    art.hidden = !onScene;
    art.style.fontSize = `${(size * 0.62 / width) * 100}cqw`; // an emoji is this much of its sticker (.sticker-art in style.css)
    art.style.left = `${[18, 50, 82, 34, 66][i]}%`;
    art.style.top = `${i < 3 ? 55 : 78}%`;
    picture.append(art);
  });
  return picture;
}

function drawScenes() {
  $('scenes').classList.toggle('phone', shape === 'phone');
  $('scenes').replaceChildren(...STICKER_SETS.map((set, i) => {
    const card = make('section', 'scene');
    const title = make('h3', '', `${i + 1}. ${set.icon} ${set.name} `);
    title.append(make('code', '', set.id));
    const row = make('div', 'row');
    row.append(...set.stickers.map((emoji) => makeStickerArt('', emoji)));
    card.append(title, scenePicture(set), row);
    return card;
  }));
}

document.querySelectorAll('[data-shape]').forEach((button) => button.addEventListener('click', () => {
  shape = button.dataset.shape;
  document.querySelectorAll('[data-shape]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  drawScenes();
}));
$('on-scene').addEventListener('click', () => {
  onScene = !onScene;
  $('on-scene').setAttribute('aria-pressed', String(onScene));
  drawScenes();
});
$('others').append(...STICKER_EMOJI.map((emoji) => makeStickerArt('', emoji)));
drawScenes();
