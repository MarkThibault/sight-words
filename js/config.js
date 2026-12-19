'use strict';

// Settings and content lists. Edit these to change how the app looks and sounds.

const APP_VERSION = '1.50.1'; // shown at the bottom of the home screen; bumped automatically when a PR merges into main
const STORAGE_KEY = 'sightWords.progress.v1';
const VOICE_KEY = 'sightWords.voice.v1';
const STICKER_SPOTS_KEY = 'sightWords.stickerSpots.v1'; // where stickers were dragged to on the home screen
const STICKER_SEED_KEY = 'sightWords.stickerSeed.v1';   // which random grid the stickers are laid out on (🎲 picks a new one)
const OFF_WORDS_KEY = 'sightWords.offWords.v1'; // kept apart from progress, so a reset doesn't turn words back on
const SETTINGS_KEY = 'sightWords.settings.v1'; // the Grown-up corner's switches, kept apart from progress so a reset leaves them
const GROWNUP_TIP_KEY = 'sightWords.grownupTipSeen.v1'; // saved by older versions the first time they opened, so the welcome knows they've played before
const WELCOME_KEY = 'sightWords.welcome.v1'; // the first-time welcome's step: 'read', 'word' or 'done' (see js/welcome.js)
const SPEECH_RATE = 0.9;     // a little slower than normal speech (much slower sounds robotic)
const SOUND_RATE = 0.75;     // sounds not recorded yet, said by the device's voice when sounding a word out
const SOUND_GAP_MS = 300;    // the pause between sounds when sounding a word out
const HOME_PANEL_ALPHA = 1;  // how solid the home screen's white panel is: 1 hides the stickers behind it, lower lets them show through (try levels with 🛠️ on localhost)
const SOUND_EFFECTS_VOLUME = 1; // how loud the sound effects in js/sound-effects.js are (0.5 is half as loud)
const ROUND_MAX_WORDS = 10;    // the most words in a round of Let's Read or Check-up (a Timed run uses them all)
const GAME_MAX_WORDS = 8;      // the most words in a game of Listen & tap or Build the word
const NEXT_WORDS = 4;          // every round and game includes this many next words to learn (the first without a star, in words.json order)
const GAME_REPEAT_LIMIT = 2;   // games of one kind in a row before that game's button waits for the other game or a reading round
// "Needs practice" in the Grown-up corner (never shown to the child):
const PRACTICE_TRIES = 6;        // each word keeps its last this-many tries in Listen & tap and Build the word
const PRACTICE_MISSES = 3;       // misses among them that put a word on the list
const PRACTICE_CLEAR = 3;        // right the first time this many tries in a row takes it off again, and starts its count fresh
const PRACTICE_STUCK_ROUNDS = 8; // or: reading rounds a word was shown in and passed with Next, with no star yet
// Opening the Grown-up corner with a press and hold on ⚙️:
const SETTINGS_HOLD_MS = 800;       // how long to hold
const SETTINGS_HOLD_SLIP_PX = 80;   // how far the finger can slip from where it started before the hold gives up
const SETTINGS_HOLD_TIP_MS = 2000;  // how long "Hold longer" shows after letting go early
const WORD_GROUP_SIZE = 10;      // the Words page lists the words in groups this size, each with its own goal
const CORNER_MESSAGE_MS = 3000;  // how long the Words page says what a sticker circle or switch just did
const PRACTICE_SHOW = 5;         // the most words on the Progress page (the Words page marks them all)
// The medals in a game, and the share of its possible points that earns each one. Bronze has to stay at or below
// the lowest possible score (1 point a word in both games), so finishing always earns it. Gold is every word right the first time.
const GAME_MEDALS = [
  { emoji: '🥉', name: 'bronze', share: 0.2 },
  { emoji: '🥈', name: 'silver', share: 0.6 },
  { emoji: '🥇', name: 'gold', share: 1 }];
const MEDALS_PER_TROPHY = 10;  // the most games a trophy takes, with bronze every time. All gold takes 4.
const LISTEN_CHOICES = 4;      // words to choose from (fewer if fewer words are turned on)
const LISTEN_WORD_POINTS = 4;  // points for finding a word, minus 1 for each wrong tap first
const LISTEN_NEXT_MS = 1700;   // the pause after a right answer, so the right-answer sound and the word can be heard
const BUILD_MIN_TILES = 5;     // every word shows at least this many tiles, counting its own parts
const BUILD_EXTRA_MIN = 2;     // tiles that don't belong, added to make it harder: at least this many...
const BUILD_EXTRA_MAX = 3;     // ...and at most this many
const BUILD_WORD_POINTS = 5;   // points for finishing a word, minus 1 for each wrong tile...
const BUILD_MIN_WORD_POINTS = 1; // ...but never below this
const BUILD_NEXT_MS = 800;     // the pause after the finished word has been said
// The "New sticker!" card after "I know it!" gives a star: it pops up over the word, holds so a young child can see the
// sticker and read its word, then shrinks into 🏠. The next word comes once it lands.
const NEW_STICKER_POP_MS = 400;   // popping up
const NEW_STICKER_HOLD_MS = 1000; // holding still
const NEW_STICKER_FLY_MS = 400;   // shrinking into 🏠
const CHEERS = ['Great job!', 'Awesome!', 'You did it!', 'Super reader!', 'Way to go!', 'Fantastic!'];
const STICKER_GLIDE_MS = 500;   // stickers gliding to new spots, with 🎲 or when sticker play opens and closes
const STICKER_MIN_SIZE = 36;    // stickers shrink down to this to stay off the buttons, then start to overlap them
const UPDATE_CHECK_MS = 60 * 1000; // how often the home screen looks for a new version (a check is one small file)
const UPDATE_MESSAGE_MS = 900;  // how long "Updating…" shows before the page fades
const UPDATE_FADE_MS = 400;     // the fade before reloading; matches html::after in style.css
const UPDATE_RELOAD_WAIT_MS = 3000; // reloads anyway if the new version hasn't taken over by then
const STICKER_COLORS = ['#e03131', '#e8590c', '#e67700', '#2f9e44', '#0c8599', '#1971c2', '#7048e8', '#c2255c'];
// Stickers come in sets, each with a scene for the home screen. Every "I know it!" earns the next sticker of the
// first set with one still missing, in the order listed here (and shown in the star pill), and finishing a set unlocks its scene. Each set needs SET_SIZE stickers.
// A scene is a soft background (.scene-<id> in style.css) plus a few faded emoji: [emoji, size in px on a tablet,
// left %, top %]. Scene emoji and icons never repeat a set's sticker, so they're never mistaken for stickers.
const SET_SIZE = 5;            // stickers in a set, which is also the stars it takes to unlock a scene
const STICKER_SETS = [
  { id: 'beach', name: 'The Beach', icon: '🏖️', stickers: ['🦀', '🐚', '⛵', '🌴', '🍦'],
    decor: [['☀️', 64, 70, 3], ['☁️', 46, 33, 8], ['☁️', 36, 12, 18], ['🏖️', 110, 4, 84], ['☁️', 40, 88, 30]] },
  { id: 'space', name: 'Outer Space', icon: '🌌', stickers: ['🚀', '🌙', '🪐', '👽', '🛸'],
    decor: [['🌑', 80, 74, 6], ['☄️', 50, 3, 30], ['🌍', 76, 5, 74], ['✨', 40, 90, 52], ['✨', 34, 30, 6]] },
  { id: 'sea', name: 'Under the Sea', icon: '🌊', stickers: ['🐙', '🐠', '🐳', '🦈', '🐡'],
    decor: [['🫧', 50, 30, 14], ['🐟', 46, 86, 30], ['🪸', 100, 4, 86], ['🌿', 90, 90, 86], ['🫧', 40, 70, 92]] },
  { id: 'farm', name: 'The Farm', icon: '🌾', stickers: ['🐮', '🐷', '🐔', '🐴', '🚜'],
    decor: [['☀️', 60, 88, 6], ['☁️', 44, 28, 9], ['☁️', 34, 62, 15], ['🌾', 70, 5, 88], ['🏡', 84, 93, 80]] },
  { id: 'jungle', name: 'The Jungle', icon: '🍃', stickers: ['🦁', '🐵', '🦜', '🐯', '🐘'],
    decor: [['🌿', 90, 4, 12], ['🍃', 50, 92, 18], ['🌺', 46, 8, 72], ['🌿', 80, 95, 84], ['🍃', 40, 50, 95]] },
  { id: 'garden', name: 'The Garden', icon: '🌷', stickers: ['🌻', '🌸', '🐝', '🐞', '🦋'],
    decor: [['☀️', 60, 90, 7], ['☁️', 40, 22, 10], ['🌷', 70, 6, 90], ['🌼', 50, 94, 86], ['🌱', 46, 50, 95]] },
  { id: 'party', name: 'Party Time', icon: '🎉', stickers: ['🎂', '🧁', '🍩', '🍭', '🎈'],
    decor: [['🎉', 70, 8, 10], ['🎊', 60, 92, 14], ['🪅', 64, 7, 88], ['✨', 40, 90, 60], ['🎀', 50, 94, 90]] },
  { id: 'snow', name: 'Snowy Day', icon: '❄️', stickers: ['⛸️', '🛷', '🧣', '🧤', '🦭'],
    decor: [['❄️', 50, 8, 10], ['☁️', 44, 40, 7], ['❄️', 38, 90, 24], ['🏔️', 110, 4, 84], ['🌲', 80, 94, 84]] },
  { id: 'pond', name: 'The Pond', icon: '💧', stickers: ['🦆', '🦢', '🐊', '🐌', '🐛'],
    decor: [['☀️', 56, 88, 6], ['☁️', 40, 24, 10], ['🌾', 80, 4, 86], ['🍃', 44, 92, 44], ['🌱', 50, 94, 90]] },
  { id: 'town', name: 'Busy Town', icon: '🏙️', stickers: ['🚕', '🚓', '🚑', '🚲', '🛴'],
    decor: [['🏙️', 100, 5, 86], ['☁️', 44, 30, 8], ['🚦', 46, 92, 40], ['🏢', 80, 94, 84], ['☁️', 34, 70, 14]] },
  { id: 'camp', name: 'Camping', icon: '🏕️', stickers: ['⛺', '🔦', '🦝', '🌰', '🍄'],
    decor: [['🌲', 90, 4, 84], ['🌲', 70, 94, 82], ['🏕️', 60, 50, 94], ['☁️', 40, 26, 9], ['🪨', 40, 88, 30]] },
  { id: 'music', name: 'Music Show', icon: '🎵', stickers: ['🎸', '🎺', '🎻', '🎹', '🎷'],
    decor: [['🎵', 50, 8, 12], ['🎶', 56, 90, 14], ['🎤', 60, 6, 86], ['✨', 40, 88, 60], ['🎼', 54, 93, 88]] },
  { id: 'castle', name: 'Fairy Castle', icon: '🏰', stickers: ['🐉', '🧚', '🪄', '💎', '👸'],
    decor: [['🏰', 110, 5, 84], ['☁️', 44, 30, 8], ['✨', 40, 90, 20], ['🚩', 40, 92, 60], ['🌷', 50, 94, 90]] },
  { id: 'breakfast', name: 'Breakfast', icon: '🍳', stickers: ['🥞', '🧇', '🥐', '🥚', '🥛'],
    decor: [['☀️', 60, 88, 6], ['🍳', 60, 6, 12], ['🫖', 64, 5, 86], ['🌼', 46, 94, 86], ['☁️', 36, 40, 8]] },
  { id: 'sports', name: 'Game Day', icon: '🏟️', stickers: ['🏈', '⚾', '🎾', '🏐', '🥏'],
    decor: [['☀️', 60, 90, 6], ['☁️', 44, 26, 9], ['🚩', 46, 6, 40], ['🏁', 50, 94, 50], ['🌳', 90, 5, 86]] },
  { id: 'sky', name: 'Up in the Sky', icon: '🌤️', stickers: ['✈️', '🪁', '🦅', '🛩️', '🪂'],
    decor: [['🌤️', 64, 88, 6], ['☁️', 56, 20, 12], ['☁️', 44, 60, 30], ['☁️', 50, 8, 70], ['🕊️', 40, 92, 84]] },
  { id: 'desert', name: 'The Desert', icon: '🏜️', stickers: ['🐪', '🌵', '🦎', '🐫', '🏺'],
    decor: [['☀️', 70, 88, 6], ['🏜️', 110, 5, 86], ['🪨', 50, 94, 88], ['☁️', 36, 30, 10], ['🌾', 44, 60, 94]] },
  { id: 'fair', name: 'Fun Fair', icon: '🎪', stickers: ['🎠', '🎡', '🎢', '🍿', '🍬'],
    decor: [['🎪', 100, 5, 86], ['🎊', 50, 92, 12], ['✨', 40, 8, 20], ['🚩', 40, 90, 60], ['🎏', 54, 94, 88]] },
  { id: 'picnic', name: 'Picnic', icon: '🧺', stickers: ['🥪', '🧃', '🍇', '🥨', '🐜'],
    decor: [['☀️', 60, 90, 6], ['☁️', 44, 28, 9], ['🌳', 100, 5, 84], ['🧺', 60, 94, 88], ['🌼', 44, 50, 95]] },
  { id: 'night', name: 'Night Sky', icon: '🌃', stickers: ['🌠', '🦇', '🔭', '🦗', '🏮'],
    decor: [['✨', 44, 10, 10], ['✨', 36, 80, 16], ['☁️', 44, 45, 8], ['🌲', 90, 5, 86], ['🏡', 80, 93, 84]] },
];
// Stickers once every set is full (or for words beyond the sets), picked at random as before. Prize stickers come from here too.
// Stickers earned before sets came in keep their emoji from this older, bigger list.
const STICKER_EMOJI = [
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐸', '🐧', '🐤', '🦉', '🦄', '🐢', '🐬',
  '🦕', '🦖', '🦒', '🦓', '🦔', '🍎', '🍌', '🍉', '🍓', '🍒', '🍍', '🥕', '🌽', '🍕', '🍪', '🌈',
  '🌞', '⛄', '🚗', '🚒', '🚌', '🚂', '🚁', '⚽', '🏀', '🎁', '🎨', '🧸', '🥁', '👑'];
const FLY_IN_DELAY_MS = 700;   // after a round, how long the home screen shows before new stickers and scenes fly into the 🐵/🙈 switch
const FLY_IN_GAP_MS = 350;     // the time between each one taking off
const SCENE_CELEBRATION_MS = 2000; // how long "set complete!" shows before it shrinks into the switch (a tap skips ahead)
const PRIZE_CARD_DELAY_MS = 1800; // after a game that earns a trophy, how long the 🏆 gets to fly in before "Pick your prize!" shows
const LOCKED_HINT_MS = 400;    // after a locked scene's 🔒 wiggles, the pause before the 🐵/🙈 switch wiggles, back toward reading
const SCENE_HINT_MS = 2500;    // how long "Learn more words to unlock more scenes!" shows in the 🖼️ tray
const CONFETTI_COLORS = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa', '#f783ac'];
// Only used if words.json can't be loaded (for example, when index.html is opened straight from disk).
const FALLBACK_WORDS = ['I', 'a', 'the', 'can', 'see', 'my', 'to', 'we', 'and', 'up', 'you', 'like',
  'go', 'he', 'on', 'at', 'me', 'was', 'yes', 'for', 'be', 'are', 'with', 'as'];
