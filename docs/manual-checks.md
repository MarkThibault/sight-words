# Manual checks

Things only a person on a real device can check: the browser tests can't hear sound, use touch, or install the app.
Each PR that adds something like this adds a line here. Tick it off once tried, with the device and date, and
delete the ticked lines when the list gets long. A ticked line with only a date passed on the Sight Words Review page,
which doesn't record the device.

Devices: **T** = the tablet, **P** = a phone, **I** = the installed app (from the home screen), not a browser tab.

## Grown-up Corner (#84–#91)

- [x] T: open the Corner in portrait and landscape. The rounded tab track, cards and Back button fit, and nothing is cut off. *(passed 2026-12-03)*
- [x] P: the four tabs fit across the screen with each icon above its word, are easy to tap, and the white one shows the page that's open. *(passed 2026-12-03)*
- [x] T/P: Back (the device's back gesture) closes each pop-up, then the Corner, one at a time. *(passed 2026-12-03)*
- [x] T: **Reset all progress** asks first, and "Keep it all" leaves everything as it was. *(passed 2026-12-03)*
- [x] T: 🔁 **Needs practice** lists words after a few misses in Listen & tap or Build the word, and its 🔊 plays the word. *(passed 2026-12-03)*
- [x] T/P: the **Words** page shows groups of ten as soft tiles (two columns on the tablet, one on a phone), each heading's ⭐ count and bar match the stickers, and tapping a sticker circle or a switch shows a short message at the bottom that goes by itself. *(passed 2026-12-03)*
- [x] T: **▶ Practice these words** shows "👋 Hand it to your child", and the child's tap on **Let's read!** starts the round with sound. *(passed 2026-12-03)*
- [x] T: 📅 **This week** marks today green after a finished round, and ‹ › show last week. *(passed 2026-12-03)*
- [x] T: **Sound effects off** silences the boop and cheers, but words still play. *(passed 2026-12-03)*
- [x] T: **Calmer animations** makes the stickers and cards fade instead of bounce. *(passed 2026-12-03)*
- [x] I (tablet): **Save a copy** downloads a file, and you can find it in Files/Downloads. *(passed 2026-11-19)*
- [x] I (tablet): **Load a copy** with that file brings the progress back (try it on a second device or after a reset). *(passed 2026-12-03)*
- [ ] T: 🔁 **Check-up** on the home screen plays only starred words.
- [x] T: the Corner looks like the rest of the app: dots, orange title, yellow-edged cards. *(passed 2026-12-03)*
- [x] T: the home screen's white card, with stickers dragged behind it. Check it's fully solid (`HOME_PANEL_ALPHA` 1), so no sticker shows through, even with many dragged behind it. *(passed 2026-12-03)*
- [x] T/P: holding ⚙️ with a thumb, letting it slip a little, still opens the Corner. **Keep holding…** and its bar can be seen past your hand, and letting go early says **Hold longer**. Try it in the installed app too. *(passed 2026-12-19)*

## Games (#102 and Build the word blanks)

- [x] T: **Hear it again** sits below the cards in Listen & tap, and under the word in Build the word, and both are easy to reach. *(passed 2026-11-19)*
- [x] T: Build the word shows blank lines, not letters. Tapping the word sounds out the placed parts and the next blank, then stops. Listen for the sounds being right, especially a silent "e" blank. *(passed 2026-12-03)*
- [x] T: A wrong tile in Build the word lights up the blank being looked for (purple) while its sound plays, then it goes back to a plain line. *(passed 2026-12-03)*

## Older, still untried on the tablet

- [ ] T: medals, trophies and picking a prize sticker.
- [ ] T: the sticker hub: stickers waiting in the 🐵/🙈 switch, the "New!" tag, and the set-complete card shrinking into the switch.

## Stickers stay put

- [x] T/P: open and close the 🐵/🙈 switch with many stickers. None of them move or change size: the title only covers and uncovers the ones in the middle. 🎲 still slides them all, smoothly. *(passed 2026-12-19)*

## Sticker pictures

- [ ] T/P: every sticker is a Noto picture, the same on the tablet and the phone. Cows, pigs, dogs and other animals your child already had now show their whole body, with the same words.
- [ ] T/P: no sticker is only a head. The Jungle has a leopard, Outer Space a satellite and Fairy Castle a unicorn with a body, and any old lion, alien or princess became one of those, with the same word.
- [ ] T/P: **Pick your prize!** scrolls easily with a finger to the new ones at the bottom (gorilla to space monster), without picking one by accident.
- [ ] T: with Wi-Fi off, close the app and open it again. The stickers, **My stickers** and the prize stickers all show their pictures.
- [ ] T: dragging stickers and turning pages is as smooth as before, and a long press on a sticker never offers to save a picture.

## The sticker book

- [x] T/P: in sticker play, ◀ and ▶ turn the pages smoothly, and are easy for a child to tap. Each page has its own big stickers, and they're where they were left. *(passed 2026-12-19)*
- [x] T: finish a set (🛠️ **One star from a set** on the computer), then open sticker play: it opens at the new page and the five stickers pop out. *(passed 2026-12-19)*
- [ ] T/P: in sticker play, drag a sticker: the folder in the corner turns into a 🗑️, which grows under the finger and takes the sticker. Tap the folder, then the sticker, to bring it back above the open box.
- [ ] T/P: the folder always shows the first four stickers in **My stickers**. Their order is the same on every page, and no sticker wears a small bubble.
- [ ] T/P: on a page with no stickers, 🎲 still shows, and tapping it wiggles the sticker folder.
- [ ] T/P: scroll **My stickers** with a finger without tapping stickers by accident. The phone's back gesture closes the box, not the app.

## Updates

- [x] I (phone): with the app left open in the background after a new version is merged, switch back to it. **Update** either installs by itself or, when tapped, shows "Updating…" and comes back on the new version. It never sits there doing nothing. *(passed 2026-12-15)*

## First-time welcome

- [x] T: on a fresh install (or 👋 in 🛠️ on the computer), the welcome card is easy to read in portrait and landscape, and **Hand it over** fits. Then the bouncing 👆 sits on **Let's Read!**, then on the word, without covering it, and goes once the word is tapped. Watch whether a child follows it without being told. *(passed 2026-12-18)*

## All 100 words

- [x] T: play the new words (32–100) once each and listen: each word's recording, and Sound it out on a few (*one*, *two*, *who*, *little*, *please*, *our*), including the new "wuh" sound in *one*. *(passed 2026-12-15)*
- [x] T: the 11 new scenes (Busy Town to Night Sky) look soft and light, and the cream panel and sticker tags stay easy to read on each. The 🖼️ tray fits all 20. *(passed 2026-12-19)*
