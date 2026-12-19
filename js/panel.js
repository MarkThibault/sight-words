'use strict';

// Grown-up corner (press and hold the ⚙️ button): a full-screen page with four pages of its own. Progress (how it's
// going and the next words), Words (per-word stickers and switches), Settings (voice and reset) and Guide.
// The tabs switch pages on every screen; on phones each tab's icon sits above its word, so all four fit.

const WORD_FILTERS = {
  all: { label: 'All', test: () => true },
  starred: { label: '⭐ Has a star', test: (word) => stats(word).known },
  learning: { label: 'Learning', test: (word) => !stats(word).known && !state.offWords.has(word) },
  practice: { label: '🔁 Needs practice', test: (word) => !state.offWords.has(word) && practiceNeed(word) !== null },
  off: { label: 'Turned off', test: (word) => state.offWords.has(word) },
};
let wordFilter = 'all';
let weeksAgo = 0; // This week (0) or last week (1)
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Ideas for practicing the tricky words away from the screen, a different one each day. {words} is where they go.
const PRACTICE_TIPS = [
  'Point out {words} in tonight’s bedtime story.',
  'Write {words} on sticky notes and hide them around the house to find and read.',
  'Hunt for {words} on cereal boxes, signs and menus together.',
  'Write {words} in chalk outside, or with a finger in sand or bath foam.',
  'Make up a silly sentence together that uses {words}.',
  'Write {words} on cards and take turns reading them. Let your child catch you getting one wrong!',
  'Ask your child to find {words} on a page of any book, like a treasure hunt.',
];

// Pressing ⚙️ shows "Keep holding…" beside it, clear of the finger, with a bar that fills until the corner opens.
// Letting go early swaps it for "Hold longer" for a moment.
let holdTipTimer = null;

function holdToOpenPanel() {
  onLongPress(els.settingsBtn, {
    ms: SETTINGS_HOLD_MS,
    slip: SETTINGS_HOLD_SLIP_PX,
    start: () => showHoldTip(false),
    early: () => {
      showHoldTip(true);
      holdTipTimer = setTimeout(hideHoldTip, SETTINGS_HOLD_TIP_MS);
    },
    done: () => {
      hideHoldTip();
      openPanel();
    },
  });
}

function showHoldTip(early) {
  clearTimeout(holdTipTimer);
  els.holdText.textContent = early ? 'Hold longer' : 'Keep holding…';
  els.holdBar.hidden = early;
  els.holdTip.hidden = false;
  // Not a CSS animation, so the bar still fills with Calmer animations, where it shows how long is left
  if (!early) els.holdBar.firstElementChild.animate([{ width: '0%' }, { width: '100%' }], SETTINGS_HOLD_MS);
}

function hideHoldTip() {
  clearTimeout(holdTipTimer);
  els.holdTip.hidden = true;
}

function openPanel() {
  wordFilter = 'all';
  weeksAgo = 0;
  fillPanelNumbers();
  renderPanel();
  showPanelPage('progress');
  if (canSpeak) renderVoiceOptions();
  renderSettings();
  els.backupNote.hidden = true;
  els.panel.showModal();
  els.panelBody.scrollTop = 0; // once it's showing: while it's closed there's nothing to scroll, and it would keep its old place
}

function showPanelPage(page) {
  els.panel.querySelectorAll('.gc-page').forEach((section) => { section.hidden = section.dataset.page !== page; });
  els.panel.querySelectorAll('.gc-tab').forEach((tab) => {
    const shown = tab.dataset.page === page;
    tab.setAttribute('aria-selected', String(shown));
    tab.tabIndex = shown ? 0 : -1; // the Tab key goes to the page shown; the arrow keys move between tabs
  });
  els.panelBody.scrollTop = 0;
}

// The arrow keys move along the tabs, round from the last to the first, and Home and End jump to the ends. As on
// a tap, the page changes with the tab.
function moveTab(e) {
  const tabs = [...els.panel.querySelectorAll('.gc-tab')];
  const at = tabs.indexOf(e.target);
  const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
  if (at < 0 || to === undefined) return;
  e.preventDefault();
  const tab = tabs[(to + tabs.length) % tabs.length];
  showPanelPage(tab.dataset.page);
  tab.focus();
}

function renderPanel() {
  renderProgressPage();
  renderWordsPage();
}

// How it's going: a few numbers, and the words every round and game includes until they have a star.
function renderProgressPage() {
  const total = state.words.length;
  const off = state.offWords.size;
  const best = bestTime();
  const tile = (big, small) => {
    const el = make('div', 'gc-tile');
    el.append(make('b', '', big), make('span', '', small));
    return el;
  };
  els.progressTiles.replaceChildren(
    // Just the number is big, so it stays on one line in a narrow tile, up to "⭐ 100"; "of 100" goes underneath
    tile(`⭐ ${knownWords().length}`, `of ${total} words have a star` + (off ? ` · ${off} turned off` : '')),
    tile(`👂 ${state.words.filter((w) => stats(w).heard > 0).length}`, `of ${total} words heard so far`),
    tile(`🏆 ${trophyCount()}`, `${trophyCount() === 1 ? 'trophy' : 'trophies'} · 🏅 ${plural(medalCount(), 'medal')}`),
    tile(`🖼️ ${unlockedScenes().length}`, `of ${STICKER_SETS.length} scenes unlocked`),
    tile(`⏱️ ${best === null ? '–' : formatTime(best)}`, best === null ? 'no Timed run yet' : 'best Timed run'),
  );
  renderPracticeList();
  renderWeek();
  const next = nextWordsToLearn(state.words);
  els.nextWords.replaceChildren(...(next.length
    ? next.map((word) => make('span', 'gc-word', word))
    : [make('p', '', 'Every word has a star! 🎉')]));
}

// This week (or last): the days a round or game was finished, and the words that got their star.
function renderWeek() {
  const start = weekStart(weeksAgo);
  const played = new Set(daysPlayed());
  els.weekTitle.textContent = weeksAgo ? '📅 Last week' : '📅 This week';
  els.weekPrev.disabled = weeksAgo === 1;
  els.weekNext.disabled = weeksAgo === 0;
  let count = 0;
  els.weekDays.replaceChildren(...WEEKDAYS.map((name, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    const date = day.toLocaleDateString('en-CA');
    const cell = make('li', 'week-day', name[0]);
    const isPlayed = played.has(date);
    if (isPlayed) count += 1;
    cell.classList.toggle('played', isPlayed);
    cell.classList.toggle('today', date === today());
    cell.classList.toggle('later', date > today());
    cell.title = `${name}: ${isPlayed ? 'played' : 'not played'}`;
    cell.setAttribute('aria-label', cell.title);
    return cell;
  }));
  els.weekPlayed.textContent = count ? `Played on ${plural(count, 'day')}` : 'No rounds or games played yet';
  const stars = starsInWeek(weeksAgo);
  els.weekStars.replaceChildren(...(stars.length
    ? stars.map((word) => make('span', 'gc-word new-star', word))
    : [make('p', 'panel-tip', weeksAgo ? 'No new stars last week.' : 'No new stars yet this week.')]));
}

function showWeek(ago) {
  weeksAgo = ago;
  renderWeek();
}

// Needs practice: each word with why, and 🔊 to hear it. The Words page marks the rest, past PRACTICE_SHOW.
function renderPracticeList() {
  const needs = wordsToPractice();
  els.practiceEmpty.hidden = needs.length > 0;
  const more = needs.length - PRACTICE_SHOW;
  els.practiceMore.hidden = more <= 0;
  els.practiceMore.textContent = `And ${more} more, marked 🔁 on the Words page.`;
  els.practiceStart.hidden = needs.length === 0;
  renderPracticeTip(needs.slice(0, 2).map((need) => need.word));
  els.practiceList.replaceChildren(...needs.slice(0, PRACTICE_SHOW).map((need) => {
    const row = document.createElement('li');
    const why = make('span', 'practice-why');
    const reasons = [];
    if (need.misses) {
      reasons.push([`Missed ${need.misses} of the last ${need.tries} tries in games`]);
      if (need.mixedUp) reasons.push(['mixed up with ', make('b', '', need.mixedUp[0]), ` ${need.mixedUp[1]}×`]);
    }
    if (need.skipped) reasons.push([`Skipped in ${need.skipped} reading rounds, no star yet`]);
    if (need.forgot) reasons.push(['Picked Practice it in a Check-up']);
    if (need.known) reasons.push(['has a star']);
    reasons.forEach((parts, i) => why.append(...(i ? [' · '] : []), ...parts));
    const hear = make('button', 'chip', '🔊');
    hear.setAttribute('aria-label', `Hear ${need.word}`);
    hear.addEventListener('click', () => sayWord(need.word));
    row.append(make('span', 'practice-word', need.word), why, hear);
    return row;
  }));
}

// "Try away from the screen", with the two words that need it most. The tip changes each day, not each time it's opened.
function renderPracticeTip(words) {
  els.practiceTip.hidden = words.length === 0;
  if (!words.length) return;
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
  const [before, after] = PRACTICE_TIPS[day % PRACTICE_TIPS.length].split('{words}');
  const named = words.flatMap((word, i) => [...(i ? [' and '] : []), make('i', '', word)]);
  els.practiceTip.replaceChildren(make('b', '', '💡 Try away from the screen: '), before, ...named, after);
}

// ▶ Practice these words: the corner closes, and a pop-up asks the grown-up to hand the device over. The child's
// tap on Let's read starts a reading round of just those words (and, being a real tap, lets the sound play).
function showHandoff() {
  els.panel.close();
  els.handoff.showModal();
}

function startPracticeRound() {
  els.handoff.close();
  startRound('practice');
}

function renderWordsPage() {
  els.wordFilters.replaceChildren(...Object.entries(WORD_FILTERS).map(([id, filter]) => {
    const chip = make('button', `chip${id === wordFilter ? ' on' : ''}`,
      `${filter.label} ${state.allWords.filter(filter.test).length}`);
    chip.setAttribute('aria-pressed', String(id === wordFilter));
    chip.addEventListener('click', () => {
      wordFilter = id;
      renderWordsPage();
    });
    return chip;
  }));
  const words = state.allWords.filter(WORD_FILTERS[wordFilter].test);
  els.panelListEmpty.hidden = words.length > 0;
  // Groups of WORD_GROUP_SIZE in learning order, each with how many of its words have a star: a goal to work through.
  // A filter keeps the groups, showing only their matching words, and the count is always the whole group's.
  const groups = [];
  for (let start = 0; start < state.allWords.length; start += WORD_GROUP_SIZE) {
    const all = state.allWords.slice(start, start + WORD_GROUP_SIZE);
    const shown = all.filter((word) => words.includes(word));
    if (shown.length) groups.push(renderWordGroup(start, all, shown));
  }
  els.panelList.replaceChildren(...groups);
}

function renderWordGroup(start, all, shown) {
  const group = make('section', 'word-group');
  const head = make('div', 'word-group-head');
  const end = start + all.length;
  const title = make('h4', 'word-group-title', all.length === 1 ? `Word ${start + 1}` : `Words ${start + 1}–${end}`);
  const stars = all.filter((word) => stats(word).known).length;
  const bar = make('span', 'word-group-bar');
  bar.setAttribute('aria-hidden', 'true');
  bar.append(make('span'));
  bar.firstChild.style.width = `${(stars / all.length) * 100}%`;
  const goal = make('span', 'word-group-goal');
  goal.append(bar, `⭐ ${stars} of ${all.length}`);
  head.append(title, make('span', 'word-group-line'), goal);
  const list = make('ul', 'word-tiles');
  list.append(...shown.map(renderWordRow));
  group.append(head, list);
  return group;
}

// One word: the word with how often it was heard, its sticker circle, and its switch. The circle shows the word's
// sticker, or a dashed + to give it one. The switch turns the word on or off for practice; at least one word always
// stays on. The word is the switch's label, so tapping the word flips it too. Both say what they did, for a moment.
function renderWordRow(word) {
  const s = stats(word);
  const isOn = !state.offWords.has(word);
  const row = document.createElement('li');
  row.classList.toggle('off', !isOn);
  const name = make('label', 'panel-word');
  const toggle = document.createElement('input');
  toggle.type = 'checkbox';
  toggle.id = `word-switch-${state.allWords.indexOf(word) + 1}`;
  name.htmlFor = toggle.id;
  toggle.className = 'word-switch';
  toggle.setAttribute('role', 'switch');
  toggle.checked = isOn;
  toggle.disabled = isOn && state.words.length === 1;
  toggle.addEventListener('change', () => {
    setWordOn(word, toggle.checked);
    renderPanel();
    showCornerMessage(toggle.checked ? `“${word}” is back on` : `“${word}” is off: it's skipped in practice`);
  });
  name.append(word);
  if (isOn && practiceNeed(word)) name.append(make('span', 'practice-mark', '🔁'));
  const text = make('div', 'panel-text');
  text.append(name, make('span', 'panel-heard', s.heard ? `heard ${s.heard}×` : 'not heard yet'));
  const sticker = s.known ? stickerFor(word) : '';
  const circle = make('button', `sticker-btn${s.known ? '' : ' empty'}`);
  circle.append(s.known ? makeStickerArt('', sticker) : '+');
  circle.setAttribute('aria-label', s.known ? `Take away the ${sticker} sticker from ${word}` : `Give ${word} a sticker`);
  circle.disabled = !isOn;
  circle.addEventListener('click', () => {
    const had = s.known; // stats() is the saved record itself, so setKnown changes it
    setKnown(word, !had, true);
    renderPanel();
    if (had) showCornerMessage('Took the ', makeStickerArt('', sticker), ` sticker away from “${word}”`);
    else showCornerMessage(`Gave “${word}” the `, makeStickerArt('', stickerFor(word)), ' sticker');
  });
  row.append(text, circle, toggle);
  return row;
}

// A short message at the bottom of the Grown-up Corner, saying what was just done; a new one replaces it
let cornerMessageTimer = null;
function showCornerMessage(...parts) { // text, or a sticker's picture
  els.gcToast.replaceChildren(...parts);
  els.gcToast.classList.add('show');
  clearTimeout(cornerMessageTimer);
  cornerMessageTimer = setTimeout(() => els.gcToast.classList.remove('show'), CORNER_MESSAGE_MS);
}

// The sound effects and Calmer animations switches. On a device set to reduce motion, calmer is always on.
function renderSettings() {
  els.effectsSwitch.checked = soundEffectsOn;
  els.calmSwitch.checked = reduceMotion;
  els.calmSwitch.disabled = deviceReducesMotion;
  els.calmTip.textContent = deviceReducesMotion
    ? 'Always on, because this device is set to reduce motion.'
    : "Stickers and medals appear without flying, and there's no confetti.";
}

function setSoundEffects(on) {
  soundEffectsOn = on;
  saveSetting('soundEffects', on);
}

// Also run as the app opens, with the saved setting.
function setCalmAnimations(on, save = true) {
  reduceMotion = deviceReducesMotion || on;
  document.documentElement.classList.toggle('calm', on);
  if (save) saveSetting('calm', on);
}

function renderVoiceOptions() {
  const voices = englishVoices();
  const best = voices[0] ? ` (${voices[0].name})` : '';
  els.voiceSelect.replaceChildren(
    new Option(`Automatic${best}`, ''),
    ...voices.map((v) => new Option(v.name, v.voiceURI)),
  );
  const saved = savedVoiceURI();
  els.voiceSelect.value = voices.some((v) => v.voiceURI === saved) ? saved : '';
}

function chooseVoice(uri) {
  saveVoiceURI(uri);
  speak('Let’s read!');
}

// Asks "are you sure?" in a pop-up over the corner. (confirm() is blocked in some browsers, such as embedded previews.)
function showResetConfirm(show) {
  if (show) {
    els.resetSaved.hidden = true; // a note from last time would say a copy was just saved
    els.resetConfirm.showModal();
  } else {
    els.resetConfirm.close();
  }
}

// The corner's numbers, in the guide and on Progress, come from config.js, so they stay right when they change.
function fillPanelNumbers() {
  const numbers = {
    roundMax: ROUND_MAX_WORDS,
    nextWords: NEXT_WORDS,
    listenChoices: LISTEN_CHOICES,
    silver: Math.round(GAME_MEDALS.find((m) => m.name === 'silver').share * 100),
    medalsPerTrophy: MEDALS_PER_TROPHY,
    setSize: SET_SIZE,
    practiceTries: PRACTICE_TRIES,
    practiceMisses: PRACTICE_MISSES,
    practiceClear: PRACTICE_CLEAR,
    practiceStuck: PRACTICE_STUCK_ROUNDS,
    practiceShow: PRACTICE_SHOW,
  };
  els.panel.querySelectorAll('[data-number]').forEach((el) => {
    el.textContent = numbers[el.dataset.number];
  });
}

function confirmReset() {
  resetProgress();
  state.lastRound = null;
  state.stickersToFly = [];
  state.scenesToFly = [];
  renderPanel();
  showResetConfirm(false);
}
