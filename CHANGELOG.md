# Changelog

## Test build v48 (2026-12-06)

Short version: the new FretMo logo, the pocket knife with a guitar neck folding out.

### Changed
- **Home screen:** the knife mark and FretMo name (with "Mo" in amber or gold) replace the old box and guitar-neck logo.
- **Section headers:** a back arrow, small knife mark and FretMo (with "Mo" in amber or gold) in place of the plain "‹ FretMo".
- **App icons:** home-screen icons, maskable icon, Apple touch icon and favicons now use the new logo.

## Test build v47 (2026-12-06)

Short version: fixes the installable app's top corner, which was missing the info and settings icons.

### Fixed
- The info icon, settings cog and light/dark button now sit together in the top right, as in the prototype. The installable version had only the theme button, which ended up top left.

## Test build v46 (2026-12-06)

Short version: back up and restore everything, and keep the test site out of search results.

### Added
- **Back up your data** (Settings): download one file with everything on the device (chord groups, songs, scales, tunings, tabs, metronome settings, preferences), and restore it on this or another phone. Restoring asks for confirmation before replacing anything.
- **Search visibility:** a noindex tag and robots.txt so the test site stays out of search results. Remove both at launch.

## Test build v45 (2026-12-06)

Short version: a new Saved section with songs, a tidier Tab writer, and a consistency pass across the app.

### Added
- **Saved section** (home screen): chord groups, scales, tunings, tabs and metronome settings in one place. **Songs** group any mix of them for one piece.
- **Settings and About icons** in the top corner.
- **Help text setting:** hide the tips and explanations once you know your way around.
- Collapsible sections for "Scales that fit this chord", "Keys this chord belongs to" and "Chords that fit this scale".

### Changed
- Saved subsections removed from Chords, Scales and Tab writer (kept in Tune and Metronome, and in Saved).
- Tab writer: New and Save at the top, button rows regrouped and centred, collapsible Notes, Play and Export, "Add chord name", starts blank with 8 columns, diagram 15% smaller. "Add 4 columns" removed.
- Chord card "More" is now a ··· button; chord detail has 1/2, Save and zoom on one row.
- Consistency: icon-only save buttons, "Tap again to delete" everywhere, Play/Stop wording, "Open" for saved items, chevron collapsibles, larger tap targets, centred button rows.
- About page updated (fonts note now depends on the build; new tips).

### Removed
- Metronome count-in.

## Test build v34 (2026-12-05)

Short version: a Keys section, practice tools in the metronome, a scale drone, links between chords and scales, and a tidy-up of the layout and button colours across the app.

### Added
- **Keys** (under Chords, between Identify and Saved): pick a key, Major or Minor, and see its seven chords with numerals. Add 7ths, play them in order, or save them all to a group in one tap.
- **Transpose** on saved groups: makes a copy of the group in another key (up or down by semitones), re-fingering each chord. The original is untouched.
- **Chord to scale links:** each chord's **More** page shows the scales that fit it and the keys it belongs to (tap a key to see its chords in Keys).
- **Scale to chord links:** on a scale, "Chords that fit this scale" lists its triads and 7th chords. Tap one to see its diagram in place (with the 1/2 shapes, save and More), tap it again to close.
- **Scale drone:** a steady root note, or root and fifth, to play a scale against. It keeps sounding while you play chords or the scale.
- **Metronome practice tools:** tap tempo, a 1 or 2 bar count-in, and a speed trainer (add BPM every few bars up to a limit). Settings are remembered.
- About and tips updated for all of the above.

### Changed
- Chord cards on the main chord pages are simpler: name, **More** and zoom. Save, the 1/2 shape switch and Notes are on the More page.
- Saved chords use the same card as the other chord screens.
- Saved group buttons sit in one row, with Play in order first and Delete group moved to the bottom.
- Buttons follow one colour style: red for delete (darker red for "tap again to confirm"), filled play buttons with a play or stop symbol, and save icons that fill while you are choosing where to save.
- Chord tabs read Find, Identify, Keys, Saved. Search buttons all say Go.
- Metronome help is tucked into "How it works". Chip lists no longer stretch single items.
- New texts translated into Spanish, German, French and Portuguese (Claude-drafted, still to be reviewed by a native speaker).

### Fixed
- Tab writer notes box no longer runs past the screen edge on small phones.
- English with German or solfège note names no longer hits a translation error on some messages.

### Technical
- `sw.js` cache version bumped to `fretmo-v34`.

## Test build v17 (2026-12-05)

Short version: FretMo now speaks Spanish, German, French and Portuguese, and has a choice of note names.

### Added
- **Settings screen** (link on Home, beside About and tips) with two choices:
  - **Language:** English, Español, Deutsch, Français, Português. The first time, the app uses your device language if it is one of these, otherwise English. Your choice is remembered.
  - **Note names:** letters (C D E F G A B), German (H for B, B for Bb), or solfège (Do Re Mi Fa Sol La Si, with the Spanish, French or Portuguese spelling to match the language). The setting changes notes, chords, scales, the fretboard and the tuner.
- Around 320 translated texts: buttons, headings, hints, About and tips, messages and screen reader labels, including scale and mode names.

### How it works
- Translation is a display layer. The app's text stays in English underneath and is swapped as screens appear, so saved groups, saved tabs, tunings and the chord engine are unchanged.
- Anything without a translation falls back to English.

### Known limits
- Quick search, chord and scale search boxes, and voice search still understand English terms and letter note names.
- Names you type yourself (groups, tabs, saved tunings) and the three starter groups stay as written.
- Tab writer exports (PDF and text) stay in English.
- Asian languages are not included yet.
- The translations were drafted by Claude. A native-speaking guitarist should review the music terms before wide release.

### Technical
- `sw.js` cache version bumped to `fretmo-v17`.

## Test build v16 (2026-12-05)

Short version: better sound on iPhones.

### Fixed
- **iPhone sound:** the app now asks iOS to treat it as media playback, so sound plays even with the side silent switch on. It also resumes audio that iOS has paused (after a call, Siri or switching apps), and wakes audio on the first tap, touch or key press.
- If sound is still blocked, a short notice appears suggesting what to check (silent switch, volume, Bluetooth). Tap it to dismiss.
- A very quiet looping audio element runs on iOS only to keep the audio channel open. iOS may show it in the lock screen media controls.

### Technical
- `sw.js` cache version bumped to `fretmo-v16`.

## Test build v15 (2026-12-05)

Short version: tuner hold, scale playback with highlighting, chord shape updates from your review and published charts, floppy-icon save buttons, and sounds that stop when you leave a screen.

### Added
- **Tab writer** (earlier push): the TAB editor is part of the app.
- **Tuner:** double-tap a string to hold its note (re-plucks every 3 seconds). Tap the held note to stop. Single tap is 1.5x longer and uses the same plucked-string sound as chords and scales.
- **Scales:** play through the selected notes (box, range or default pattern). Each note is highlighted as it plays. Speed is 0.5s per note with a short fade-out on each.
- **Chords:** a short fade-out on each note, with the same length as before.

### Changed
- **Chord shapes (standard tuning only):**
  - 18 changes from your chord review: 12 new first shapes and 6 new second shapes across 14 chords (Csus4, Dbsus2, Dsus4, Ebsus2, Faug, Fsus2, F#aug, Gm, Gmaj7, Ab9, B7, Cmadd9, Aaug, Cadd9).
  - 32 more chords now show an easier shape from the published charts first (Eb and Ab families, Dbm7, Ddim, D7sus4, F#9, Bb7, Bbaug, Dadd9, Amadd9, Am6, Bb6, Bm6, F#m6, Gm6, Fm6, FmMaj7, B7#9, B7#5, BmMaj7, Dm/A). The previous first shape moves to second.
  - Implemented as an override table (`OV`) applied only in standard tuning. Other tunings are unchanged.
- **Save buttons** use the floppy icon everywhere, including Identify.
- **Volume:** tuner, chords, scales and tabs are matched for loudness.

### Fixed
- Sounds cancel when you go back to the menu or change screen (the metronome keeps running on purpose).
- Double-tap one-string-at-a-time chord playback now cancels when you tap elsewhere.

### Technical
- `sw.js` cache version bumped to `fretmo-v15`.
