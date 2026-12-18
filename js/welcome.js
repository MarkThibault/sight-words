'use strict';

// The first-time welcome. The first time the app opens on a device, a card tells the grown-up what to expect and
// where their corner is. When it closes (its button or back), a bouncing hand shows the child the way: first to
// Let's Read!, then, in the round, to the word, which they tap to hear. Each step is saved, so after the app is
// closed it picks up where it was, and it never comes back once the word has been heard.
// WELCOME_KEY holds the step: none yet (the card shows), 'read' (the hand is on Let's Read!), 'word' (on the word
// card) or 'done'.

const welcomeStep = () => readStorage(WELCOME_KEY);

// At start-up
function startWelcome() {
  if (!welcomeStep()) {
    // A device that opened an older version, which saved GROWNUP_TIP_KEY, or that has progress has played before
    if (readStorage(GROWNUP_TIP_KEY) || readStorage(STORAGE_KEY)) writeStorage(WELCOME_KEY, 'done');
    else els.welcome.showModal();
  }
  showWelcomeHand();
}

function closeWelcome() {
  if (!welcomeStep()) writeStorage(WELCOME_KEY, 'read');
  showWelcomeHand();
}

// Moves the hand on, if it's at that step
function moveWelcomeHand(from, to) {
  if (welcomeStep() !== from) return;
  writeStorage(WELCOME_KEY, to);
  showWelcomeHand();
}

function showWelcomeHand() {
  const step = welcomeStep();
  els.start.classList.toggle('coach', step === 'read');
  els.card.classList.toggle('coach', step === 'word');
}
