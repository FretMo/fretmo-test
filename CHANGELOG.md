# Changelog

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
