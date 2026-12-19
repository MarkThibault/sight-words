'use strict';

// The sticker pictures. A sticker is saved as an emoji, which is its name, and drawn with its picture in stickers/, so it
// looks the same on every device. The pictures are from Google's Noto Emoji (see stickers/README.md).
// Also loaded by sw.js, to save the pictures for offline play, so this file only uses js/config.js and the page's own
// things inside makeStickerArt.

// Animals whose own emoji is only a head are drawn with their whole body. What's saved doesn't change, so stickers
// earned before this show the whole animal too.
const WHOLE_ANIMALS = { '🐮': '🐄', '🐷': '🐖', '🐔': '🐓', '🐴': '🐎', '🐵': '🐒', '🐯': '🐅', '🐶': '🐕', '🐱': '🐈', '🐭': '🐁', '🐰': '🐇' };

// Every sticker the app gives out.
const ALL_STICKERS = [...STICKER_SETS.flatMap((set) => set.stickers), ...STICKER_EMOJI];

// A sticker's picture, named the way Noto names them: the emoji's code, without the "show it in color" mark (fe0f).
function stickerPicture(emoji) {
  const codes = [...(WHOLE_ANIMALS[emoji] || emoji)].map((c) => c.codePointAt(0).toString(16).padStart(4, '0')).filter((c) => c !== 'fe0f');
  return `stickers/emoji_u${codes.join('_')}.svg`;
}

// A sticker's picture in a <span class="...">. It's sized by the font size around it, like the emoji it replaces, which shows
// instead if the picture can't load.
function makeStickerArt(className, emoji) {
  const img = make('img', 'sticker-picture');
  img.alt = emoji;
  img.draggable = false; // stickers have their own dragging
  img.decoding = 'sync'; // no blink when the board is drawn again
  img.addEventListener('error', () => img.replaceWith(emoji));
  img.src = `${stickerPicture(emoji)}?v=${APP_VERSION}`;
  const el = make('span', className);
  el.append(img);
  return el;
}
