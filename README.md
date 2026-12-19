# Sight Words

**▶ Play it: [markthibault.github.io/sight-words](https://markthibault.github.io/sight-words/)**

A simple sight-word practice app for young readers. Plain HTML, CSS and JavaScript — no build step.

- Tap the word to hear it read aloud.
- **🧩 Sound it out** plays the word one sound at a time, lighting up each part, then says the whole word. Each part that makes a sound is underlined. Letters that make one sound together, like "th", "ch" and "ee", stay together, and silent letters (like the "e" in "like") are shown faded and skipped. The button only shows for words whose sounds are listed (see [Adding words](#adding-words)).
- **Next ➜** moves on, but only after the word has been heard (until then, tapping it wiggles the word).
- **I know it! ⭐** gives that word a star and a sticker. Stars are only earned this way. Once the word has been heard (tapped, or played by **🧩 Sound it out**), **I know it!** turns off until the next word, so a star means the child read it without help; **Next ➜** moves on instead. A "New sticker!" card with the sticker and its word pops up over the word, holds long enough for a young child to see it, then shrinks into 🏠, and the next word comes as it lands (`NEW_STICKER_POP_MS`, `NEW_STICKER_HOLD_MS` and `NEW_STICKER_FLY_MS` in `js/config.js`). With the device's "reduce motion" setting on, the card fades in and out instead. On a word that already has a star, a short cheer shows instead. There's no confetti, so there's one thing to look at.
- Stickers collect on the home screen. Each one is a picture from a themed sticker set (see [Sticker sets and scenes](#sticker-sets-and-scenes)) with its word on a tag, and it stays the same once earned. The pictures come with the app, so stickers look the same on every device (see [Sticker pictures](#sticker-pictures)). They sit behind the title and buttons, which are on a white card with a yellow edge, like the word card, with a dotted line under the title. Every dotted line has the same space above and below it: `--line-space` at the top of `style.css` on the home screen (smaller on phones and short screens), and `--line-space-small` in the Grown-up Corner. How much the stickers show through it is `HOME_PANEL_ALPHA` in `js/config.js`. In [sticker play](#sticker-play) they can be dragged anywhere on the home screen, and stay where they're put; otherwise they stay still. The **🎲** button, in sticker play, slides the open page's stickers into a fresh random layout. **Reset all progress** also puts them back.
- A round shows up to 10 words, once each, then returns to the home screen, where the new stickers fly into the 🐵 / 🙈 switch to wait (see [Sticker play](#sticker-play)). To change the length, edit `ROUND_MAX_WORDS` in `js/config.js`.

## First-time welcome

The first time the app opens on a device, a **Welcome! 👋** card for the grown-up says what to expect: 100 sight words with a few new ones each round, **I know it!** giving a star and a sticker when the child reads a word without help, no wrong answers, and press and hold **⚙️** to see progress. **Hand it over ▶**, or back, closes it. Then a bouncing 👆 shows the child the way: on **Let's Read!** until a round starts, then on the word card until the word is heard (tapped, or played by **🧩 Sound it out**). Each step is saved (`WELCOME_KEY`, `js/welcome.js`), so the hand picks up where it was after the app is closed, and none of it shows again. With reduce motion or Calmer animations, the hand stays still.

A device that has played before never sees it: older versions saved that the grown-up tip had been shown, and that, or any saved progress, counts. The welcome replaced that tip ("Grown-ups: press and hold ⚙️ for settings.").

## Home screen buttons

The reading game and its kinds of round come first:

- **Let's Read! ▶** — a round of up to 10 words. It always includes the next 4 words to learn (see [Learning order](#learning-order)), and the rest are the words not shown for the longest, so every word gets its turn over a few rounds.
- **🔁 Check-up** — a round of up to 10 words that already have a star: the ones not seen for the longest (in any reading round), shuffled, so learned words don't fade. It doesn't add the next words to learn. Greyed out until the first star. It ends with "You checked 10 words!". **I know it!** on a word that has a star gives a short cheer, as in any round. Its **Next** says **🔁 Practice it**: a word passed with it keeps its star and sticker, and is marked for **🔁 Needs practice** (`forgot`). (It replaced **🎯 Missing words**, a round of only words without a star, since every round now includes the next words to learn.)
- **⏱️ Timed run** — a round of all the words against the clock. The best time is saved; adding or removing words starts a fresh record.

Below a dotted line are the separate games:

- **👂 Listen & tap** — hear a word, then tap it among four choices. **🔊 Hear it again**, below the choices, says it again. A wrong tap plays a soft sound, fades that choice and says the word again, until they find it. The right one plays a happy sound, then says the word. A game is up to 8 words: the next 4 words to learn, then the ones not shown for the longest (change this with `GAME_MAX_WORDS` in `js/config.js`). Each word is worth up to 4 points, minus 1 for each wrong tap. It's open from the start and uses every word that's turned on, starred or not (it needs at least 2 words). It's practice only, so it never changes stars or stickers.
- **🧱 Build the word** — hear a word (**🔊 Hear it again** sits under the word, above the tiles), then pick out its sound parts in order ("th" + "e") by tapping them or dragging them onto the word. Extra tiles from other sight words don't belong: two or three per word, and more for short words so there are always at least 5 tiles (change these with `BUILD_MIN_TILES`, `BUILD_EXTRA_MIN` and `BUILD_EXTRA_MAX` in `js/config.js`). Each part shows as a blank, an underline as wide as its letters with the letters hidden, so it's not just matching shapes, and a placed part fills its blank and plays its sound, including the last one before the whole word is said. A silent letter plays its own recording, like "silent e". A finished word plays a happy sound before the whole word is said. A wrong tile wiggles and plays a soft sound, and the blank they're looking for lights up while its sound plays. It's open from the start and uses every word that's turned on, starred or not, including one-part words like "a" and "I" (where the job is picking the right tile from the extras). A game is up to 8 words, picked the same way. Each word is worth up to 5 points, minus 1 for each wrong tile, and never less than 1. Tapping the word sounds it out like **🧩 Sound it out**, lighting each part as it plays: the parts placed so far, then the first blank, so the child hears the sound they're looking for. It stops there and never says the whole word, and placing a tile or **Hear it again** stops it. It's practice only too, so it never changes stars or stickers.

**The back button** (Android's, or the browser's) closes whatever is on top, one thing at a time: a pop-up first, then a reading round or game (like its 🏠 button), then sticker play. On the home screen with nothing open, it leaves the app. The app keeps one history entry for each thing open and takes them off again when something closes another way, so back never does nothing (`js/back.js`).

## Learning order

`words.json` lists the words in the order to learn them, and the Grown-up corner's Words page shows them in that order, with the next ones under **Learning next** on its Progress page. Every round and game (all but the **Timed run**, which uses every word, and **Check-up**, which only reviews starred words) includes the next 4 words without a star, so they keep coming back until **I know it!** gives them one. The rest of the round is picked as before, the words not shown for the longest first, which mixes in known and new words. Turned-off words are skipped. To change how many, edit `NEXT_WORDS` in `js/config.js`.

The order starts with short, common words that make little sentences ("I can see the…"), spreads out tricky ones like *said* and *of*, and never puts look-alikes like *to* / *do* or *on* / *no* close together. There are 100 words, from Dolch's kindergarten lists and the most common words in Fry's list, which the Words page shows in ten groups of ten. New words go at the end in the order they should be learned.

## Trophies

The trophy pill at the bottom of the home screen fills with yellow toward the next trophy, from 🏅 at one end to how many trophies have been earned at the other. Above it is the matching star pill (see [Sticker sets and scenes](#sticker-sets-and-scenes)). On short screens the two sit side by side. The two pills only show progress, and tapping them does nothing. The **🏆** button in sticker play opens **My Trophies**, which shows starred words out of the total, the best time from **⏱️ Timed run**, and the medals and trophies so far.

Each game of **👂 Listen & tap** or **🧱 Build the word** has three medals, and the bar at the top fills with the points earned. Finishing always earns bronze, gold is every word right the first time, and silver is at least 60% of the points (change these with `GAME_MEDALS` in `js/config.js`).

Each medal adds one to the trophy pill, so a game adds one for bronze, two for silver or three for gold. Every 10 earns a trophy, and extras carry over (change this with `MEDALS_PER_TROPHY`). That's at most 10 games for a trophy, or 4 with all gold. A game left partway through earns no medals, even if the bar had reached one.

To keep medals coming from a mix of play rather than one game on repeat, a game can be finished twice in a row (`GAME_REPEAT_LIMIT` in `js/config.js`). Then its button greys out with "🔄 Play something else first" until the other game or a reading round (**Let's Read**, **Check-up** or **Timed run**) is finished. Tapping it then wiggles the buttons that can be played instead. A game left partway doesn't count. This is saved with progress, so it holds after the app is closed, and **Reset all progress** clears it. Medals never change stars or word stickers. Each best score saved by an older version counts as one starting medal.

A new best time, medal or trophy shows on the home screen after the round, flying into the trophy pill. All of this is saved with progress, so **Reset all progress** clears it too.

### Prize stickers

Each trophy earns a prize sticker that the child picks. After a game that earns a trophy, a "🎁 Pick your prize!" card shows every sticker that isn't on the board yet: the animals, food and toys outside the sticker sets (`STICKER_EMOJI` in `js/config.js`). Tapping one shows it big with "Put this sticker on your board?", so a slip doesn't use up the prize: **Yes!** gives it a 🏆 tag instead of a word and sends it into the 🐵 / 🙈 switch like other new stickers (or straight onto the board, if it was picked in sticker play), and **Choose again** goes back to the grid. A prize sticker can be dragged and shuffled like the others. Prize stickers don't belong to a word or a set, so they never change stars, word stickers or scenes.

**Later** saves the pick. Until it's picked, the trophy pill glows, a red bubble on the 🐵 / 🙈 switch (and on **🏆** in sticker play) shows how many prizes are waiting, and **My Trophies** opens with a big **🎁 Prizes to pick!** button at the top, with the same bubble. Trophies from medals earned before prize stickers came in get a pick each too. Prize stickers are saved with progress, so **Reset all progress** clears them.

## Sticker sets and scenes

Stickers come in themed sets of 5, and every set has a scene: a background for the home screen, drawn in code (`js/scene-art.js`) to fit any screen. Scenes are pastel, so the white panel and sticker tags stay easy to read. There are 20 sets, one sticker for each of the 100 words: 🏖️ The Beach, 🌌 Outer Space, 🌊 Under the Sea, 🌾 The Farm, 🍃 The Jungle, 🌷 The Garden, 🎉 Party Time, ❄️ Snowy Day, 💧 The Pond, 🏙️ Busy Town, 🏕️ Camping, 🎵 Music Show, 🏰 Fairy Castle, 🍳 Breakfast, 🏟️ Game Day, 🌤️ Up in the Sky, 🏜️ The Desert, 🎪 Fun Fair, 🧺 Picnic and 🌃 Night Sky.

- Each new star's sticker is the next one in the first set that isn't finished yet, in the order the star pill shows them, so the pill colors in from the left as it fills. Finishing a set unlocks its scene. The set size, which is also the stars a scene takes, is `SET_SIZE` in `js/config.js`. The sets and their scenes are `STICKER_SETS` there, and each scene's picture is in `js/scene-art.js` under the set's `id`.
- The star pill at the bottom of the home screen shows the set being collected: earned stickers in color, missing ones as dark shapes, and a dashed box with the scene they unlock. It fills with yellow as the set fills, like the trophy pill beside it. On short screens it only fills, from ⭐ to the scene. After a round that earns stickers, the line under the buttons can add "2 more to finish the set!".
- When a set is finished, a "🎉 Beach set complete!" card pops up after the round's new stickers have flown into the 🐵 / 🙈 switch, with confetti and a sound. It shows the new scene with its five stickers, and a bar along the bottom empties as its time runs out (`SCENE_CELEBRATION_MS` in `js/config.js`, 2 seconds). Then the card shrinks and flies into the switch, which wiggles as its red number goes up. A tap skips ahead. There are no buttons to choose: the new page opens the next time sticker play does (see [The sticker book](#the-sticker-book)). Until then, the red bubble on the switch (and on **🖼️** in sticker play) counts the new scenes.
- **🖼️**, beside **🎲** in sticker play once the first scene is unlocked, opens a tray of every scene with its set underneath. Scenes unlocked since the tray was last opened wear a red **New!** tag, this time only. Locked scenes show 🔒 and their missing stickers as dark shapes. Tapping one wiggles its 🔒, then the 🐵 / 🙈 switch behind the tray wiggles too, as a hint to go back and read, and "Learn more words to unlock more scenes!" shows over the bottom of the tray for a moment (the pause before the wiggle is `LOCKED_HINT_MS` and the message's time is `SCENE_HINT_MS`, in `js/config.js`). An unlocked scene shows its picture there. Tapping an unlocked scene opens its page of the sticker book. The dots are always there as the free one.
- Stickers earned before sets came in stay the same and don't count toward a set, so sets start with the next new sticker. Once every set is full, or for words beyond the sets, stickers are picked at random from `STICKER_EMOJI`, as before.
- A scene stays unlocked once earned. Taking a sticker away in the Grown-up corner leaves a gap in its set, which the next star fills first. A turned-off word's sticker is hidden but still counts toward its set. Giving a sticker in the Grown-up corner counts like a star.
- **Reset all progress** locks every scene again and goes back to the dots.

### The sticker book

Every unlocked scene is a page, after the dots, and each page has its own stickers, so they stay big however many words are learned. In sticker play, once the first scene is unlocked, **◀** and **▶** in the bottom-left corner turn the page (around from the last to the first), with the page's name between them, and **🖼️** shows every page at once. The page slides in (`PAGE_TURN_MS` in `js/config.js`). The open page is the home screen's background too, and stays open the next time the app opens.

- A finished set's five stickers live on their scene's page. The others (the set being collected, prize stickers, and stickers from before sets) are on the dots, or on the page that was open when sticker play first showed them.
- When a set is finished, its stickers leave the pages they were collected on and come together on their new one. Sticker play then opens at that page, and all five pop out.
- Each page remembers where its stickers were dragged, and **🎲** mixes up only the open page. It always shows: on an empty page a tap wiggles the sticker folder instead, as a hint to take some out (or the 🐵 / 🙈 switch, before the first sticker).
- Saves and copies from before the book still load: each sticker is found on its usual page, in the spot it was dragged to.

The rules are in "The sticker book" in `js/progress.js`.

### The sticker box

The folder in the bottom-right corner of sticker play holds the stickers that aren't on any page. It looks like a folder of apps on a tablet, with the first four stickers in the box, tiny. A page has no limit: stickers always stay the same size (`STICKER_SIZE` in `js/config.js`), and once the screen is full they overlap, as little as they can. Tapping it opens **My stickers** along the bottom, with the page still showing above: every sticker, a row for each set, then prizes and stickers from before sets. The order never changes, so a child can learn where each sticker is.

- A tap puts a sticker on the open page, in the emptiest spot above the open box, so the child sees it land. One already on the page is faded, and a tap puts it back in the box. One on another page looks like any other, and a tap brings it over from there.
- While a sticker is dragged, the folder turns into a 🗑️ garbage can. Dropping the sticker there takes it off the page and puts it back in the box, so it's never lost.
- A finished set's stickers come out of it onto their new page.

## Sticker play

The **🐵 / 🙈** switch, alone in the top-left corner, opens the child's sticker corner. Sliding it to 🙈 fades out the title with its game buttons, the bottom row (the star and trophy pills, the version number and **Update**) and **⚙️** (with 🛠️ and 🎙 on this computer). **🏆**, **🎲** and **🖼️** slide out in a row beside the switch, and the sticker folder shows in the bottom-right corner; outside sticker play they're hidden. Stickers can only be dragged while it's on, anywhere, including where the title was. Sliding it back to 🐵 brings everything back.

The stickers never move or change size as it opens and closes. They're spread over the whole screen, clear of sticker play's own buttons, so on the home screen the title covers the ones in the middle and opening the switch uncovers them.

New stickers earned outside sticker play (from **I know it!**, or a prize sticker picked) don't go straight onto the board. Back on the home screen, each one pops up in the middle and flies into the switch, one after another, and the switch wiggles as it lands. Then a finished set gets its "set complete!" card, which shrinks into the switch too (see [Sticker sets and scenes](#sticker-sets-and-scenes)). The stickers wait inside, saved even if the app closes, and pop onto the open page when sticker play next opens, or onto their new page if they finished a set. The timing is `FLY_IN_DELAY_MS` and `FLY_IN_GAP_MS` in `js/config.js`.

A red bubble on the switch adds up what's waiting inside: new stickers, prize stickers to pick and new scenes not looked at yet. It counts up as each new one lands. While sticker play is on, the switch's bubble goes away and **🏆** and **🖼️** each show their own count. The 🖼️ count clears when the scene tray is opened, or when the new page is.

While it's on, stickers flying in, a new trophy's **Pick your prize!** and automatic updates wait until it's switched off. Meanwhile **🏆** counts the prize waiting, so it can be picked there too. It's never saved, so the app always opens with everything showing.

## Sound effects

Besides the recorded words and sounds, the app plays a few short sound effects. They're made in code from tones and noise in `js/sound-effects.js`, so there's nothing to record:

- **Right answer:** two soft notes going up, in **👂 Listen & tap** and when a word is finished in **🧱 Build the word**, just before the word is said.
- **Wrong answer:** a soft falling "boop" in both games, before the word or sound is played again.
- **New star:** a shimmer when **I know it!** earns a star and sticker.
- **Medal and trophy:** a short "ta-da" on the home screen after a game, or a bigger one when it earns a trophy.
- **New scene:** a bigger version of the new-star shimmer, the way the trophy sound is a bigger medal sound, when a finished sticker set's "set complete!" card pops up. Each new sticker landing in the switch plays the soft sticker pat.
- **🎲:** a rattle that lands with each bounce of the die.
- **Stickers:** a short brush, like smoothing tape, when a sticker is picked up to drag, and a soft pat when it's put down. A tap without moving stays quiet.

To make them all louder or quieter, change `SOUND_EFFECTS_VOLUME` in `js/config.js`. To hear them all or try new ones, open the sound effects page from the developer tools (see below).

## Adding words

Edit `words.json`. It's a plain list, in the order to learn the words (see [Learning order](#learning-order)), so add new words where they should be learned, usually at the end:

```json
["was", "you", "me", "like", "new-word-here"]
```

Keep the quotes and commas. New words show up as not-yet-practiced; existing progress is kept.

Sight words often don't follow the usual sounding-out rules ("said", "of", "was"), so how each word splits into sounds is written out by hand in `WORD_PARTS` in `js/phonics.js`. A new word that isn't listed there has no **Sound it out** button until you add it, for example:

```js
the: [['th', 'DH'], ['e', 'UH']],
```

Each part is the letters shown, then the sound they make, from the list of sounds in `SOUNDS` just above it. A silent letter uses a silent sound like `SILENT_E`; for a different silent letter, add one to `SOUNDS` with `silent: true`, and record it. Then record the new word, and any sounds it uses that aren't recorded yet (see below).

## Recording the words and sounds

Every word and sound plays from a recording in `audio/`, so it sounds the same on every device. Anything not recorded yet uses the device's own voice instead, which sounds different from one tablet to the next.

To record them, run `python serve.py` in the project folder on a computer and open http://localhost:8000/recorder.html (or tap the 🎙 button next to ⚙️ on the home screen, which only shows when the app runs on this computer).

- Words and sounds are on separate tabs, each showing which are recorded and which are still missing. Tick **Show only what still needs recording** for a to-do list. It also points out words with no sounds listed in `WORD_PARTS`. **🏠 Back to the app** returns to the practice app.
- Tap 🎙, say the word or sound, tap ⏹, listen back, then 💾 Save. Silence is trimmed and the volume is evened out for you.
- With `serve.py` running, 💾 saves words straight into `audio/words/` and sounds into `audio/sounds/`, in any browser.
- Without it (for example with `python -m http.server`), Chrome and Edge ask for the project folder the first time you tap 💾 and remember it after that. Other browsers download the file, and you move it into `audio/words/` or `audio/sounds/` yourself.
- Say sounds short and clean, "b" not "buh", and hold the ones that can be held, like "mmm" and "sss", for about a second.
- Commit the new files in `audio/` so every device gets them. A pull request fails its checks if a word or sound in use has no recording.

## Grown-up corner

Press and hold the **⚙️** button in the top-right corner of the home screen for about a second. **Keep holding…** shows beside it, with a bar that fills until the corner opens. The finger can slip off the button a little without losing the hold; letting go early, or sliding far away, says **Hold longer** for a moment. (A quick tap doesn't open it, so kids don't get in by accident.) The [first-time welcome](#first-time-welcome) says so.

The corner fills the whole screen and has four pages. On a big screen, its title, tabs and pages sit in a centered column no wider than the recorder page (900 px, `--gc-width` in `style.css`), with the dots on either side. Tabs below the title switch between them: one rounded pale-yellow track, with the page being shown in white, so they read as places rather than buttons. They're real tabs for screen readers (each linked to its page with `aria-controls` and named by it), and with a keyboard only the page shown is in the Tab key's order, while ← → (round from the end), Home and End move between them. On a phone (600 px wide or less), the four tabs share the width, each with its icon above its word, so they fit down to a 320 px screen without scrolling sideways. There are no page titles: the white tab shows which page is open. **🏠 Back to the app** (just **🏠** on a phone), or back, closes the corner. It looks like the rest of the app and its recorder and sound effects pages: the cream dotted background, the orange title, white cards with a thick yellow edge and a soft shadow (only buttons have the solid pressing edge, so cards don't look tappable), dotted lines between the parts of Settings and the Guide, and chunky pill buttons. It always opens on Progress.

- **📊 Progress:** how many words have a star and have been heard, trophies and medals, scenes unlocked and the best Timed run, each a big number on one line with the rest under it ("⭐ 12", "of 100 words have a star"), so the five tiles fit side by side. Below them, **🔁 Needs practice** (see below), **Learning next**, the next words to learn, the ones every round and game includes until they have a star, and **📅 This week**: the days, Sunday to Saturday, a round or game was played, finished or not (today outlined, days still to come greyed out), and the words that got their star from the child that week (not stars given on the Words page, which are marked `byGrownup`). Its **‹** arrow shows last week, and **›** comes back. Only those two weeks of days are saved (`daysPlayed` in `js/progress.js`), counting from the version that added it.
- **📝 Words:** every word in learning order, in groups of ten (`WORD_GROUP_SIZE`). Each group's heading shows how many of its words have a star, with a short bar, as a goal to work through, and a filter keeps the groups with only their matching words. Each word sits on a soft tile, in two columns (one on a phone), with how many times it was heard under it, then its sticker circle and its on/off switch (tapping the word flips it too). The circle shows the word's sticker, or a dashed **+**; tapping it gives or takes away a sticker. A sticker circle or switch says what it just did in a short message at the bottom of the screen (`CORNER_MESSAGE_MS`). The buttons at the top show all the words, only those with a star, those still being learned, those that need practice (marked 🔁), or those turned off.
- **⚙️ Settings:** the voice (see below), two switches, and **Reset all progress**. **Sound effects** turns off the little sounds made in `js/sound-effects.js` (words and sounds from `audio/` still play, and the sound effects page still plays them all). **Calmer animations** does what the device's own "reduce motion" setting does: new stickers, cards and medals appear without flying, and there's no confetti. On a device already set to reduce motion it's always on. Both are saved apart from progress (`sightWords.settings.v1`), so a reset leaves them as they are. **Save or move progress** has **⬇ Save a copy**, which downloads `sight-words-progress-<date>.json` with progress, turned-off words, sticker spots and the switches (not the voice, since each device has its own), and **⬆ Load a copy**, which checks the file was saved by the app, in a format it knows, asks in a pop-up like Reset does (saying when the copy was saved and how many words have a star), then replaces those and reloads. The code is in `js/backup.js`. A copy records its format in `version` (`BACKUP_VERSION`), which only goes up when what's saved changes; a copy newer than the app is turned away with "Update the app, then try again", and a file without one isn't treated as a copy. **Reset all progress** which erases the best time, medals, trophies, prize stickers and scenes too. It asks first in a pop-up over the corner, with **Keep everything** already chosen (**Keep it all** on phones, so both answers fit side by side). The pop-up also has **⬇ Save a copy first**, which saves a copy as Save a copy does and stays open, saying where it went, so the grown-up still chooses. Back closes the question and keeps everything.
- **📖 Guide:** a guide for grown-ups. It opens with **👋 Start here**, four short steps for busy grown-ups (play Let's Read most days, check Needs practice weekly, save a copy now and then, and look through each page once). Then the games, how stars, stickers, medals and trophies are earned, what the on/off switches do, how to install the app for offline play, and a link to the privacy page. Its numbers, like the words in a round or the medals in a trophy, come from `js/config.js`, so they stay right when those change.

### Needs practice

The Progress page lists the words a child finds hard, so a grown-up knows what to practice together. It shows up to 5, the most missed first, each with why and a 🔊 to hear it, and the Words page marks every one with 🔁. The child never sees any of it, and it never changes stars, stickers or medals. The Guide page explains it too.

A turned-on word is on the list when either:

- **It keeps getting missed in the games.** Each word keeps its last 6 tries in Listen & tap and Build the word: right the first time, or missed (any wrong tap or wrong tile while finding or building it). In Listen & tap a miss also notes the word tapped instead, shown as "mixed up with *saw* 2×". 3 misses among those tries put it on the list, whether it has a star or not, since **I know it!** is the child's own tap.
- **It's stuck without a star.** It was shown in 8 reading rounds (Let's Read or one started with ▶ Practice these words, but not a Timed run, which is a race) and passed with **Next** while it had no star. Being one of the next words to learn, it comes back every round, so this catches a word that isn't clicking.
- **It was picked for practice in a Check-up.** It has a star, and was passed with **🔁 Practice it** in a **🔁 Check-up**. It keeps its star and sticker, and **I know it!** on it in any round takes it off.

Below the list:

- **💡 Try away from the screen** suggests a way to practice the two words that need it most, like pointing them out in a bedtime story or writing them in chalk. It changes once a day. The ideas are `PRACTICE_TIPS` in `js/panel.js`.
- **▶ Practice these words** closes the corner and shows a pop-up, "👋 Hand it to your child", with a big **Let's read! ▶** for the child to tap (already chosen) and **Not now** (or back) to close it. The child's tap starts a reading round of just those words (up to 10, shuffled), for the child to play with a grown-up, and being a real tap it also lets the sound play. To the child it's a round like any other, so **I know it!** still earns a star, and it ends with "You read 3 words!".

Right the first time 3 times in a row takes a word off, and drops its older misses, so it needs fresh misses to come back. A star clears its stuck count. Counting starts from the version that added it, so the list fills up over a few days of play. The numbers are `PRACTICE_TRIES`, `PRACTICE_MISSES`, `PRACTICE_CLEAR`, `PRACTICE_STUCK_ROUNDS` and `PRACTICE_SHOW` in `js/config.js`. It's saved with each word's progress (`tries`, `skipped` and `forgot`, see `js/progress.js`), so **Reset all progress** clears it.

### Turning words on and off

Each word on the Words page has an on/off switch. A word that's turned off is skipped in every round and left out of the starred words in My Trophies, and its sticker is hidden until it's turned back on. Its sticker still counts toward its set. Turned-off words are saved separately from progress, so **Reset all progress** leaves them off. At least one word always stays on.

## Making the voice sound natural

Recorded words and sounds (see above) sound the same everywhere. For anything not recorded yet, the app uses the voices built into the device and picks the most natural-sounding one it finds. To choose a different one, open the Grown-up corner's **Settings** page, pick from **Voice**, and tap **🔊 Test**. The choice is saved on that device.

Better voices you can add for free:

- **iPad / iPhone:** Settings → Accessibility → Spoken Content → Voices → English. Download an "Enhanced" voice (for example Ava or Samantha), then close and reopen the app.
- **Android (Chrome):** the "Google US English" voices are usually already there.
- **Windows (Edge):** the "Online (Natural)" voices such as Aria and Jenny sound best, but need an internet connection.

## Where progress is saved

In the browser on that device (`localStorage`). A different tablet or browser starts fresh, and clearing the browser's website data erases progress.

When the app runs installed (from the home screen, or as the Play Store app), it asks the browser to keep its saved data, so the browser doesn't clear it when the device runs low on space. Chrome decides by itself without asking anyone. In a browser tab it never asks, since some browsers (Firefox) would show a pop-up for it. Clearing the browser's website data still erases progress either way.

## Trying it on your computer

Browsers won't load `words.json` when you double-click `index.html` (it falls back to a built-in copy of the list). To test with your real list, run this in the folder and open http://localhost:8000:

```
python serve.py
```

`serve.py` works like `python -m http.server 8000`, and also lets the sound recorder save into `audio/`. It has the browser check every file for a newer copy, so edits show on a normal reload (unchanged files aren't downloaded again). It only answers this computer; to try the app on a tablet on the same Wi-Fi, use `python -m http.server 8000` instead.

## Tests

Every pull request plays the app in a real browser, at a phone size and a tablet size, and fails if something a child would notice breaks. The tests are in `tests/`:

| File | What it checks |
| --- | --- |
| `reading.spec.js` | A round of **Let's Read** gives stars and fills the sticker sets in order, finished sets unlock their scenes, a sticker taken away leaves a gap the next star fills, **Next** waits until the word is heard, **I know it!** turns off once the word is heard or sounded out, **I know it!** shows a "New sticker!" card with the sticker and its word that holds before flying into 🏠 (and only a cheer on a word that already has a star, never confetti), a new round started straight after **I know it!** begins at its first word, and a **Timed run** keeps the best time, starting fresh when the number of words changes. Stars from an older save get their stickers as the app opens, and drawing a screen never saves |
| `games.spec.js` | **Listen & tap** and **Build the word** cheer each word with its points, earn the right medal and never change stars or stickers, a wrong answer gets another try, a game waits its turn after two in a row, and **Reset all progress** clears every reward but keeps turned-off words off, and **Hear it again** sits below the cards in both games, **Build the word** shows blanks that a right tile fills, tapping its word sounds out the placed parts and the first blank, then stops, and a wrong tile lights the blank being looked for while its sound plays |
| `trophies.spec.js` | A game that completes a trophy offers a prize sticker, never a set sticker or one already on the board; the pick lands on the board with a 🏆 tag; and **Later** saves it for My Trophies |
| `words.spec.js` | A word turned off in the Grown-up corner is skipped in rounds and games, its sticker hides until it's back on, and the last word on can't be turned off |
| `scenes.spec.js` | The 🖼️ tray tags a new scene "New!" once, a locked scene says how to unlock it, and picking a scene changes the background. There are enough sets for every word, a sticker is never in two sets or among the prize stickers, scene icons never look like a sticker. Every scene draws properly on any shape of screen, with no emoji in it, again when the screen turns, and shows in the tray once unlocked |
| `from-disk.spec.js` | Opening `index.html` straight from disk still works, with the built-in word list |
| `motion.spec.js` | The "New sticker!" card flies into 🏠, new stickers fly into the 🐵/🙈 switch, and medals into the trophy pill, landing and counting with the device's "reduce motion" setting on or off |
| `back.spec.js` | Back goes home from a reading round or either game (stopping it), closes a pop-up, and in sticker play closes a pop-up first, then switches sticker play off. Closing things with their own buttons, or a round ending by itself, leaves no extra back steps, so back on the home screen leaves the app |
| `font.spec.js` | The Andika font loads from the app's own `fonts/` folder, in regular and bold, and the app asks nothing of any other site |
| `manifest.spec.js` | The manifest keeps the app's identity (its `id` is the start page, as installs had before it was set), says it's English, for education and kids, and lists icons that exist at the sizes it says, with a maskable one. It lets the app turn both ways, and lists labeled phone and tablet screenshots that exist at their sizes |
| `grownup.spec.js` | The Grown-up corner opens at the top, on Progress with the star count and next words, the Words page lists the words in groups of ten with each group's stars, in tiles of at most two columns that fit a 360 px phone, with the switch at the end of each row, the sticker circle and switch say what they did in a short message, its buttons show only the matching words (still under their group), and the Guide opens with Start here, on a big screen it sits in a centered column no wider than the recorder page, every screen switches pages with the tabs, which fit a 320 px phone without scrolling sideways and are linked to their pages and move with the arrow keys, and Reset all progress asks in a pop-up that Keep everything or back closes without erasing, This week starts on Sunday and shows the days played and the child's new stars (not ones given on the Words page) with ‹ for last week, and starting a round or game saves today even if it's left early, keeping only two weeks |
| `practice.spec.js` | Listen & tap notes the word tapped by mistake and Build the word a wrong tile, Next on a word without a star counts a skipped round (not in a Timed run) and a star clears it, **Practice it** in a Check-up keeps the star and sticker and lists the word until **I know it!**, Progress lists the words that need practice with why (at most 5, the rest counted), the Words page marks them, 3 right in a row takes a word off, ▶ Practice these words waits on a hand-off pop-up (Not now and back close it), then plays just those words, and the tip names the two that need it most |
| `settings.spec.js` | With sound effects off a wrong tap plays no boop but still says the word, Calmer animations skips the confetti, both stay after a reload and a reset, and a device set to reduce motion keeps Calmer animations on |
| `hold.spec.js` | With a real touch, holding **⚙️** opens the Grown-up corner even when the finger slips off the button, **Keep holding…** shows beside it, letting go early or sliding far away says **Hold longer** and opens nothing, and the message fits between the 🐵 switch and **⚙️** on small phones |
| `backup.spec.js` | Save a copy downloads progress, turned-off words and switches but not the voice, Load a copy asks first (Keep and back change nothing) then replaces everything and reloads, a file that isn't a copy, or a copy from a newer version, is turned away, and Reset's Save a copy first saves one and leaves the question open |
| `privacy.spec.js` | The grown-up guide links to the privacy page, which opens in its own tab, in the app's font, with nothing from another site |
| `pages.spec.js` | The sticker book: each scene is a page with its own stickers, ◀ ▶ go around them, 🎲 mixes up only the open page and wiggles the folder on an empty one, a new sticker lands on the open page, a finished set comes together on its own page, and older progress keeps every sticker and dragged spot |
| `box.spec.js` | The sticker box: its folder shows the first four stickers and no number, the stickers always keep their order, with no bubble for the page one is on, a tap puts a sticker on the page, above the open box, or back while the others stay put, the folder turns into a garbage can while a sticker is dragged and puts it away, back closes the box first, a page takes any number of stickers without shrinking or hiding one, and a finished set comes out of the box onto its new page |
| `storage.spec.js` | Installed, the app asks the browser once to keep its progress; in a browser tab, or once it's kept, it never asks |
| `order.spec.js` | `words.json` holds the approved 100 words in learning order, every word has its sound parts, and **Let's Read**, **Listen & tap** and **Build the word** always include the next 4 words without a star, even ones just shown, skipping turned-off words, while **Check-up** waits for a star and plays only starred words, the ones not seen for the longest |
| `busy.spec.js` | A downloaded update installs on reopening only when nothing is in the way (sticker play, a pop-up, another screen or a "set complete!" celebration), and new stickers wait to fly in while My Trophies is open |
| `updates.spec.js` | With a real service worker: the installed app opens in its font and plays its recordings with no connection, a new version downloads in the background and the **Update** button installs it with progress kept and only the new saved copy left, a downloaded version installs by itself when the app is next opened, and **Update** still works after another window of the app has installed the new version. Each test runs its own server at `127.0.0.1` (offline play is off on `localhost`) that switches to the next version the way the version bump does |
| `devtools.spec.js` | The 🛠️ panel's jumps lead to the real trophy, prize and "set complete!" moments, **2 stickers waiting** sends two stickers into the switch, **Next round: 2 words** shortens only the next round, and **Restore my progress** puts saved progress back exactly, and **Home panel** previews how see-through the panel is without saving, back to `HOME_PANEL_ALPHA` on reload |
| `welcome.spec.js` | On a new device the welcome shows once and back closes it, then the hand moves from **Let's Read!** to the word and goes once it's heard, picking up after a reload; a device that played before never sees either, 🛠️ shows them again without touching progress, and **Start fresh** clears everything until **Restore my progress** puts it back |
| `sticker-art.spec.js` | Every sticker has its own picture that loads, an animal earned as a head shows its whole body without changing what's saved, stickers the app no longer gives become the ones that took their place, and the emoji shows if a picture can't load |
| `sticker-lab.spec.js` | The developer stickers page, opened from 🛠️, draws every scene with its set, and lists every other sticker |
| `server.spec.js` | `serve.py` has the browser check each file for a newer copy, so edits show on a normal reload, and an unchanged file isn't downloaded again |
| `layout.spec.js` | Stickers stay out from behind sticker play's buttons, also when the font arrives late, stay in the same spots at the same size when sticker play opens and closes, can be caught while they glide, and the home screen's dotted lines have the same space above and below, on every size, and the ‹ › of This week sit in the middle of their buttons |

Each test starts from fresh saved progress, set up in the test, and fails on any script error. They can't tell how a sound sounds or a game feels, so keep trying changes on a tablet.

On GitHub, a failed test runs once more so its failure shows twice, but the check still fails even if the second try passes: a test that only passes sometimes is hiding a real problem. A failed test's screenshot and trace are saved with the run, under **Artifacts**.

To run them on your computer, install the test tools once, then run the tests:

```
npm install
npm test
```

They use the Edge already on a Windows computer, or Chrome elsewhere, so no browser is downloaded. They start their own copy of `serve.py` on port 8123, so the usual one on port 8000 can stay open. `npx playwright test --project=tablet` runs only the tablet size, and `npx playwright test --headed` shows the browser while it plays. The app itself still has no dependencies: `package.json` is only for the tests.

`npm install` also turns on a check before every commit (`.githooks/pre-commit`): it runs the same basic checks as every pull request (`node .github/scripts/check-site.js`: script errors, missing recordings or sticker pictures, and broken links) and stops the commit if one fails. It takes a few seconds. The browser tests take minutes, so run them yourself before committing.

## Sticker pictures

A sticker is saved as an emoji, which is its name, and drawn with its picture from `stickers/`. The pictures are [Noto Emoji](https://github.com/googlefonts/noto-emoji) by Google, used under the Apache License 2.0; `stickers/README.md` says which release, and the license files have to stay with them. If a picture can't load, the emoji itself shows.

`js/sticker-art.js` works out each sticker's picture. Animals whose emoji is only a head are drawn with their whole body (`WHOLE_ANIMALS`). What's saved is still the head, so older progress and copies need no change. Noto draws some others only as a head, so the app doesn't give those (🦁 🦊 🐻 🐼 🐨 🐸 🐹 👽 👸), and `OLD_STICKERS` in `js/progress.js` swaps any in older progress for what took their place. The one exception is 🦄: its body was drawn for this app.

To add a sticker, add its emoji to `js/config.js` and its picture to `stickers/`. The basic checks name any picture that's missing.

## How the code is organized

The JavaScript lives in `js/`, as plain scripts loaded in order by `index.html` (no modules, so opening the file from disk still works). Each file can use anything from the files loaded before it.

| File | What's in it |
| --- | --- |
| `utils.js` | General helpers used across files: making page elements (`make`), shuffling, hashing, time formatting, safe `localStorage` access, animations, long-press |
| `config.js` | Settings and lists: sticker emoji, colors, cheers, fallback word list |
| `sticker-art.js` | Each sticker's picture, also used by `sw.js` to save them for offline play |
| `state.js` | Page elements (`els`) and the state shared between files (`state`) |
| `words.js` | Loading `words.json`, and the words turned off in the Grown-up corner |
| `progress.js` | Saved progress: stars, stickers and their pages in the sticker book, heard counts, best time, medals, and whose turn each word has next |
| `speech.js` | Choosing a voice and reading words aloud |
| `phonics.js` | The sounds, and how each word splits into them for **Sound it out** |
| `audio.js` | Playing the recordings in `audio/`, or the device's voice for anything not recorded |
| `sound-effects.js` | The sound effects, made in code: right and wrong answers, new star, medal, trophy, dice and stickers |
| `effects.js` | Toasts, confetti, and stickers and medals flying into place |
| `stickers.js` | Drawing stickers, laying them out on the home screen, dragging them around, and flying new ones into the 🐵 / 🙈 switch |
| `scene-art.js` | The drawn scenes, as pictures made in code to fit the screen |
| `sticker-box.js` | The sticker box: its folder button, and putting stickers on a page or away |
| `scenes.js` | Scenes behind the stickers, turning the sticker book's pages, the star pill, and the 🖼️ tray |
| `home.js` | Home screen and switching screens |
| `practice.js` | Rounds, the timer, the word card and sounding words out |
| `listen.js` | The Listen & tap game |
| `build.js` | The Build the word game |
| `trophies.js` | The medal bar in the games, the trophy pill on the home screen, and the My Trophies pop-up |
| `panel.js` | Grown-up corner: its pages and tabs |
| `backup.js` | Grown-up corner: saving a copy of progress to a file, and loading one back |
| `offline.js` | Turning on offline play and offering new versions |
| `welcome.js` | The first-time welcome card and the hand that shows the child where to tap |
| `back.js` | The back button: one history entry for each thing open, and closing the top one on back |
| `devtools.js` | Developer tools, only on localhost |
| `app.js` | Start up and button wiring |
| `recorder.js` | The sound recorder page (`recorder.html`) |
| `sound-lab.js` | The developer sound effects page (`sounds.html`), and the ideas tried along the way |
| `sticker-lab.js` | The developer page of every sticker and scene (`stickers.html`) |

Offline play lives in `sw.js` and the app's name, identity, language, category, orientation, icons and screenshots in `manifest.webmanifest`, both next to `index.html`. The screenshots (`screenshots/`, for install prompts and the app store) are taken from the app itself with made-up progress by `npm run screenshots` (`.github/scripts/make-screenshots.js`): run it again after a change to how the app looks, and look at them before committing. The privacy policy, for the app store and linked from the grown-up guide, is `privacy.html`: if the app ever collects or sends anything, or adds ads, purchases or links out, update it first. The Andika font is in `fonts/`, with its license (`OFL.txt`), so the app needs no other site. The browser tests are in `tests/`, with their settings in `playwright.config.js`.

## App version

The version (for example `v1.0.0`) shows in the bottom-right corner of the home screen, so you can tell whether a tablet has the latest copy. It comes from `APP_VERSION` in `js/config.js`.

The version goes up on its own: each time a pull request is merged into `main`, a GitHub Action (`.github/workflows/bump-version.yml`) raises it, commits the change and tags it (for example `v1.0.1`).

- Every pull request needs exactly one version label, or its Label check fails: **`patch`** (1.0.0 → 1.0.1), **`minor`** (1.0.0 → 1.1.0) or **`major`** (1.0.0 → 2.0.0).
- The action also updates the `?v=` stamps on the style and script links in `index.html`, `recorder.html`, `sounds.html`, `stickers.html` and `privacy.html`, and on the recordings, so tablets load the new files instead of old saved copies.
- Because the bot adds a commit to `main` after each merge, pull `main` before starting a new branch.

To bump by hand, run `bash .github/scripts/bump-version.sh patch` (or `minor` / `major`).

## Installing and playing offline

Sight Words can be installed on a phone or tablet and played without internet:

- **iPad / iPhone:** open the site in Safari, then **Share → Add to Home Screen**.
- **Android:** open the site in Chrome, then **⋮ → Add to Home screen** or **Install app**.

The app, its font and recordings are saved the first time the site is opened online, so give it a moment before going offline. When online, the app looks for a new version when it's opened and when the home screen appears or the app is switched back to, at most once a minute. A new version downloads in the background, with "Downloading new version" showing where the version number is on the home screen. Then an **Update to latest version** button replaces the version number, reading just **Update** on smaller screens. Tapping it shows "Updating…" and fades the app out and back in. Switching to another app partway through doesn't stop it: the update finishes on coming back. The update also happens by itself the next time the app is closed and reopened, unless a game or pop-up is open, and then the button stays on offer. If the app is open twice (a phone can keep a second window of it) and the other window installs the update first, the button stays on offer here too, and tapping it reloads into the new version.

**Saved progress stays on each device, at this web address:**
- On iPad and iPhone, the home-screen app usually keeps its own progress, separate from Safari, so it starts fresh.
- Removing the app usually erases its progress.
- Moving the site to a new address starts fresh.

## Developer tools

When the app runs at `http://localhost:8000`, a **🛠️** button appears on the right of the home screen, below **⚙️**. It opens a panel, which a tap anywhere else closes (that tap still does what it tapped). The panel previews the update statuses: Normal, Downloading, Update ready and Updating. The **Update to latest version** button works in the preview too. Updating plays the real message and fades, with a plain reload in place of a new version. Saved progress isn't changed.

**Jump to** sets up the moment just before a reward, so you can watch the real one without playing up to it:

- **🏆 Next game earns a trophy** puts the medals one short of the next trophy. Any medal from the next game of **Listen & tap** or **Build the word** then plays the medal flight, the trophy fanfare and **Pick your prize!**
- **⭐ One star from a set** gives stars, with their stickers, to words without one until the set being collected needs one more. The next **I know it!** on a new word (**Let's Read** always includes some) finishes the set with its celebration.
- **🐵 2 stickers waiting** gives stars to the first two words without one, as **I know it!** would. Their stickers fly into the 🐵 / 🙈 switch, and pop out onto the board when it's opened.
- **⚡ Next round: 2 words** makes only the next **Let's Read** or **🔁 Check-up** round 2 words long, to reach the end of a round quickly. It saves nothing.
- **👋 First-time welcome** starts the [first-time welcome](#first-time-welcome) over, as on a new device: the card, then the hand. It doesn't touch progress.
- **🧹 Start fresh** clears everything this browser has saved and restarts the app, as on a brand-new device, so the welcome, the hand and an empty board show. Turned-off words come back on too.
- **Home panel:** Solid, 92%, 85% and 75% try how much the stickers behind the home screen's white panel show through, until the next reload. It saves nothing; the real level is `HOME_PANEL_ALPHA` in `js/config.js`.

The jumps go through the same code as real play, so what you see is what a child would see. All but the short round and the welcome change this browser's saved progress, so the first of those keeps a backup, and **↩️ Restore my progress** puts it back exactly and restarts the app.

The panel also links to **🔊 Sound effects** (`sounds.html`), a page that plays every sound effect straight from `js/sound-effects.js`, along with the other ideas tried before each one was picked. To try a new idea, add it to `SOUND_IDEAS` in `js/sound-lab.js` and compare it there.

**🖼️ Stickers and scenes** (`stickers.html`) shows every scene with its set of stickers, then the other stickers, for quick reference. It can draw the scenes for a tablet or a phone, and put each set on its scene at the size the app would show it.

## Publishing on GitHub Pages

1. Create a new repository on GitHub and upload these files (`index.html`, `recorder.html`, `sounds.html`, `stickers.html`, `privacy.html`, `sw.js`, `manifest.webmanifest`, `style.css`, `recorder.css`, `words.json`, and the `js`, `audio`, `icons`, `screenshots`, `stickers` and `fonts` folders).
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute, the site is at `https://<your-username>.github.io/<repository-name>/`.

On the tablet, open that address and use **Share → Add to Home Screen** (iPad) or **⋮ → Add to Home screen** (Android) so it opens full-screen like an app. The icon it gets comes from the `icons` folder.

## Future enhancements

- [Automate pull request reviews](docs/review-automation.md)
