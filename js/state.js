'use strict';

// Page elements and the app-wide state that more than one file reads or changes.
// State that only one file uses lives in that file instead.

const els = {
  home: $('home'), practice: $('practice'), board: $('sticker-board'), pageTurner: $('page-turner'), pagePrev: $('page-prev'), pageNext: $('page-next'), pageName: $('page-name'), homeCenter: $('home-center'),
  start: $('start-btn'), checkupBtn: $('checkup-btn'), timedBtn: $('timed-btn'), bestTime: $('best-time'),
  stickerHint: $('sticker-hint'), starCount: $('star-count'), trophyMeter: $('trophy-meter'), homeMedal: $('home-medal'), trophyCount: $('trophy-count'), starSet: $('star-set'), starScene: $('star-scene'), settingsBtn: $('settings-btn'), holdTip: $('hold-tip'), holdText: $('hold-text'), holdBar: $('hold-bar'), playToggle: $('play-toggle'), playKnob: $('play-knob'), playBadge: $('play-badge'), recorderBtn: $('recorder-btn'), shuffleBtn: $('shuffle-btn'), shuffleDie: $('shuffle-die'), shuffleShadow: $('shuffle-shadow'), scenesBtn: $('scenes-btn'), scenesBadge: $('scenes-badge'), sceneDecor: $('scene-decor'), appVersion: $('app-version'), updateBtn: $('update-btn'), devBtn: $('dev-btn'), devPanel: $('dev-panel'),
  homeBtn: $('home-btn'), timer: $('timer'), mini: $('progress-mini'),
  roundBar: $('round-bar'), roundFill: $('round-fill'), card: $('card'), word: $('word'), star: $('card-star'),
  hint: $('hint'), soundOut: $('sound-out-btn'), know: $('know-btn'), next: $('next-btn'), toast: $('toast'),
  listen: $('listen'), listenBtn: $('listen-btn'), listenNote: $('listen-note'), listenHome: $('listen-home-btn'),
  listenCount: $('listen-count'), listenBar: $('listen-bar'),
  listenAgain: $('listen-again'), listenChoices: $('listen-choices'),
  build: $('build'), buildBtn: $('build-btn'), buildNote: $('build-note'), buildHome: $('build-home-btn'),
  buildCount: $('build-count'), buildBar: $('build-bar'),
  buildAgain: $('build-again'), buildSlots: $('build-slots'), buildTiles: $('build-tiles'),
  trophyBtn: $('trophy-btn'), trophyPanel: $('trophy-panel'), trophyList: $('trophy-list'), trophyClose: $('trophy-close'),
  prizeBtn: $('prize-btn'), prizeBtnText: $('prize-btn-text'), prizeBtnBadge: $('prize-btn-badge'), trophyBadge: $('trophy-badge'), prizeCard: $('prize-card'), prizeTitle: $('prize-title'), prizeList: $('prize-list'), prizeLater: $('prize-later'),
  prizeNote: $('prize-note'), prizeActions: $('prize-actions'), prizeConfirm: $('prize-confirm'), prizeChosen: $('prize-chosen'),
  prizeYes: $('prize-yes'), prizeBack: $('prize-back'),
  panel: $('parent-panel'), gcToast: $('gc-toast'), panelList: $('panel-list'), panelListEmpty: $('panel-list-empty'), wordFilters: $('word-filters'),
  panelClose: $('panel-close'), reset: $('reset-btn'), panelBody: $('gc-body'),
  progressTiles: $('progress-tiles'), nextWords: $('next-words'),
  practiceList: $('practice-list'), practiceEmpty: $('practice-empty'), practiceMore: $('practice-more'),
  practiceTip: $('practice-tip'), practiceStart: $('practice-start'),
  handoff: $('handoff'), handoffGo: $('handoff-go'), handoffCancel: $('handoff-cancel'),
  weekTitle: $('week-title'), weekPrev: $('week-prev'), weekNext: $('week-next'), weekPlayed: $('week-played'),
  weekDays: $('week-days'), weekStars: $('week-stars'),
  resetConfirm: $('reset-confirm'), resetYes: $('reset-yes'), resetCancel: $('reset-cancel'),
  resetSave: $('reset-save'), resetSaved: $('reset-saved'),
  welcome: $('welcome'), welcomeGo: $('welcome-go'),
  stickerBox: $('sticker-box'), boxBtn: $('box-btn'), boxCount: $('box-count'), boxList: $('box-list'), boxNote: $('box-note'), boxClose: $('box-close'),
  sceneTray: $('scene-tray'), sceneList: $('scene-list'), sceneHint: $('scene-hint'),
  sceneCelebration: $('scene-celebration'), sceneCelebrationCard: $('scene-celebration-card'), sceneCelebrationTitle: $('scene-celebration-title'),
  sceneCelebrationPreview: $('scene-celebration-preview'), sceneCelebrationDecor: $('scene-celebration-decor'),
  sceneCelebrationName: $('scene-celebration-name'), sceneCelebrationSet: $('scene-celebration-set'), sceneCelebrationBar: $('scene-celebration-bar'),
  backupSave: $('backup-save'), backupLoad: $('backup-load'), backupFile: $('backup-file'), backupNote: $('backup-note'),
  loadConfirm: $('load-confirm'), loadDetail: $('load-detail'), loadYes: $('load-yes'), loadCancel: $('load-cancel'),
  effectsSwitch: $('effects-switch'), calmSwitch: $('calm-switch'), calmTip: $('calm-tip'),
  voiceSection: $('voice-section'), voiceSelect: $('voice-select'), voiceTest: $('voice-test'),
};

const state = {
  allWords: [],            // the full word list, from words.json
  offWords: new Set(),     // words a grown-up turned off in the Grown-up corner
  words: [],               // the words being practiced: allWords without the turned-off ones
  progress: { words: {} }, // saved progress (see progress.js), loaded at start up
  stickersToFly: [],       // stickers earned since the home screen was last shown, to fly into the 🐵/🙈 switch
  scenesToFly: [],         // scenes unlocked since then, whose icons fly in after them
  stickersToPop: [],       // stickers that pop onto the board the next time it's drawn
  celebrating: false,      // a finished set's "set complete!" celebration is showing
  lastRound: null,         // the round just finished, summarized on the home screen
  playing: false,          // sticker play: the title, bottom row and ⚙️ are hidden (never saved, so the app opens normally)
  devRoundWords: 0,        // 🛠️ on localhost only: how many words the next reading round has (0 = the usual)
};
