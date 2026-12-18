'use strict';

// Practice screen: rounds, the word card, and the "I know it!" / "Next" buttons.

let readingRound = null;     // the round being played: { mode: 'all' | 'checkup' | 'practice', timed, total, capped, learned, startedAt,
                             // deck, word, heard, busy } (deck: words still to come; word: the one on the card; heard: since it
                             // was shown; busy: while the "I know it!" animation plays)
let readingTimer = null;     // the Timed run's clock
let soundingOut = false;     // true while the word is being sounded out
let soundRun = 0;            // counts sound-outs, so a stopped one knows to stop

// ---------- Rounds ----------

// A round shows up to ROUND_MAX_WORDS, once each, then returns home. A Timed run shows every word, so its times compare.
// A 'checkup' round is only words with a star, the ones not seen for the longest, so learned words don't fade.
// A 'practice' round, started from the Grown-up corner, is only the words that need practice; to the child it's a
// round like any other.
function startRound(mode, timed = false) {
  const list = mode === 'checkup' ? knownWords() : mode === 'practice' ? wordsToPractice().map((need) => need.word) : state.words;
  if (list.length === 0) return;
  let deck = timed ? shuffle(list) : mode === 'practice' ? shuffle(list).slice(0, ROUND_MAX_WORDS) : pickWords(list, ROUND_MAX_WORDS, 'seenAt');
  if (state.devRoundWords) { // 🛠️ on localhost only: a short round for testing
    deck = deck.slice(0, state.devRoundWords);
    state.devRoundWords = 0;
  }
  readingRound = {
    mode, timed, total: deck.length, capped: deck.length < list.length, learned: [], startedAt: performance.now(),
    deck, word: null, heard: false, busy: false,
  };
  state.lastRound = null;
  els.timer.hidden = !timed;
  // In a Check-up, Next is "Practice it": a word with a star the child doesn't know goes on Needs practice for the grown-up
  els.next.textContent = mode === 'checkup' ? '🔁 Practice it' : 'Next ➜';
  els.roundBar.setAttribute('aria-valuemax', String(deck.length));
  showScreen('practice');
  moveWelcomeHand('read', 'word'); // the first time: the hand moves from Let's Read! to the word
  notePlayedToday(); // for This week in the Grown-up corner, even if the round is left early
  showWord();
  if (timed) {
    updateTimer();
    readingTimer = setInterval(updateTimer, 250);
  }
  if (!canSpeak && !audioCtx) showToast('This browser can’t read words aloud 😕');
}

function finishRound() {
  const done = readingRound;
  stopRound();
  noteRoundFinished(); // reading opens any game that was waiting
  const last = { mode: done.mode, total: done.total, capped: done.capped, learned: done.learned };
  if (done.timed) {
    const ms = Math.round(performance.now() - done.startedAt);
    const best = bestTime();
    Object.assign(last, { ms, best, newBest: best === null || ms < best });
    if (last.newBest) saveBestTime(ms);
  }
  state.lastRound = last;
  showScreen('home');
  confetti();
  if (last.newBest) flyMedal();
}

// Leaving mid-round (the 🏠 button) just drops the round: no summary, no time recorded.
function stopRound() {
  clearInterval(readingTimer);
  readingTimer = null;
  stopSoundOut();
  readingRound = null;
  stopAudio();
  document.querySelectorAll('.new-sticker-card').forEach((card) => card.remove()); // left mid-card: it goes with the round
}

function updateTimer() {
  if (readingRound) els.timer.textContent = `⏱️ ${formatTime(performance.now() - readingRound.startedAt)}`;
}

// ---------- Word card ----------

function showWord() {
  const game = readingRound;
  if (!game) return;
  if (game.deck.length === 0) {
    finishRound();
    return;
  }
  stopSoundOut();
  const word = game.word = game.deck.shift();
  preloadClips(game.deck.length ? [word, game.deck[0]] : [word]); // this word and the next, not the whole round
  const position = game.total - game.deck.length;
  els.roundFill.style.width = `${(position / game.total) * 100}%`;
  els.roundBar.setAttribute('aria-valuenow', String(position));
  game.heard = false;

  els.word.textContent = word;
  els.word.style.setProperty('--len', word.length);
  fitWord();
  els.card.setAttribute('aria-label', `${word}. Tap to hear it.`);

  markSeen(word);
  els.star.hidden = !stats(word).known;
  els.hint.classList.remove('off');
  els.soundOut.classList.toggle('unavailable', !wordParts(word)); // only words with their sounds listed in js/phonics.js
  setButtonsDisabled(false);
  setNextLocked(true);
  playAnim(els.card, 'slide-in');
}

function fitWord() {
  if (readingRound) fitText(els.word, els.card, 48, 16);
}

function hearWord() {
  stopSoundOut();
  sayWord(readingRound.word);
  playAnim(els.card, 'bounce');
  noteHeard();
}

function noteHeard() {
  markHeard(readingRound.word);
  els.hint.classList.add('off');
  readingRound.heard = true;
  moveWelcomeHand('word', 'done');
  els.know.disabled = true; // a star means reading it alone, so once it's been heard, Next moves on instead
  setNextLocked(false);
}

// ---------- Sounding out ----------

// Plays each sound in turn, lighting up its letters on the card, then the whole word.
// Tapping again starts over; tapping the word, "I know it!" or "Next" stops it.
function soundOut() {
  const game = readingRound;
  if (game.busy) return;
  stopSoundOut();
  const run = soundRun;
  const parts = wordParts(game.word);
  const spans = parts.map(([letters, id]) => make('span', isSilentSound(id) ? 'part silent' : 'part', letters));
  els.word.replaceChildren(...spans);
  els.word.classList.add('split');
  fitWord();
  soundingOut = true;
  noteHeard(); // the whole word is said at the end, so this counts as hearing it

  const sounds = parts.map(([, id], i) => [spans[i], id]).filter(([, id]) => !isSilentSound(id));
  let next = 0;
  const step = () => {
    if (run !== soundRun) return;
    spans.forEach((span) => span.classList.remove('on'));
    if (next < sounds.length) {
      const [span, id] = sounds[next++];
      span.classList.add('on');
      saySound(id, () => setTimeout(step, SOUND_GAP_MS));
    } else {
      soundingOut = false;
      showWholeWord();
      sayWord(game.word);
      playAnim(els.card, 'bounce');
    }
  };
  step();
}

function stopSoundOut() {
  soundRun += 1;
  if (!soundingOut) return;
  soundingOut = false;
  stopAudio();
  showWholeWord();
}

function showWholeWord() {
  els.word.classList.remove('split');
  els.word.textContent = readingRound.word;
  fitWord();
}

// ---------- Buttons ----------

function knowIt() {
  const game = readingRound;
  if (game.busy) return;
  stopSoundOut();
  if (!game.heard) hearWord(); // knowing it still counts as hearing it

  const word = game.word;
  const isNew = !stats(word).known;
  if (isNew) {
    setKnown(word, true);
    state.stickersToFly.push(word); // flies into the 🐵/🙈 switch on the home screen
    markStickerToSee(word); // and waits there until sticker play opens
    game.learned.push(word);
    els.star.hidden = false;
    playAnim(els.star, 'pop');
    updateCounters();
    playEffect('starEarned');
  } else {
    noteForgot(word, false); // read alone again, so off Needs practice
    showToast(randomCheer());
  }

  game.busy = true;
  setButtonsDisabled(true);
  const next = () => {
    game.busy = false;
    if (readingRound === game) showWord(); // not if the child left, maybe already into a new round
  };
  if (isNew) showNewSticker(word, next); // the next word comes once the card lands in 🏠
  else setTimeout(next, 1200);
}

function goNext() {
  if (readingRound.busy) return;
  if (!readingRound.heard) {
    playAnim(els.card, 'wiggle');
    return;
  }
  stopAudio();
  // For Needs practice in the Grown-up corner. A Timed run is a race, so passing a word there isn't being stuck.
  const known = stats(readingRound.word).known;
  if (!known && !readingRound.timed) noteSkipped(readingRound.word);
  else if (known && readingRound.mode === 'checkup') noteForgot(readingRound.word, true);
  showWord();
}

function setButtonsDisabled(disabled) {
  els.know.disabled = disabled || readingRound.heard; // "I know it!" stays off once the word has been heard
  els.next.disabled = disabled;
  els.soundOut.disabled = disabled;
}

// Next stays tappable while locked so a tap can nudge toward the word instead of doing nothing.
function setNextLocked(locked) {
  els.next.classList.toggle('locked', locked);
  els.next.setAttribute('aria-disabled', String(locked));
}
