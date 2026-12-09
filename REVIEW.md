# Review (phase 1, the animatic)

## Creative calls

- Storyline A, „Das Wasser erinnert sich“; B (one fixed view through five eras) and C (the pack)
  are in `STORYLINES.md`. B's fixed view is used for the last bar before the hit.
- The past is in 2.39:1, today in full 16:9: the bars close on the time slip and are gone when
  the film returns to the spring. Era and typeface go together: Barlow for today and the call to
  action, the game's Fell types for everything from the 1790s.
- Music: one CC0 orchestral piece at 90 BPM cut to 28 bars; the film jumps two levels in it (at
  the slip and at the chase) and ends on the piece's own final hit.
- Six short lines of Laub instead of "a line or two": they carry the story for a viewer who
  hears German and, as captions, for one who does not. Any of them can be removed by deleting
  its `<audio>` and its subtitle variable.
- The German trailer has no burned-in text for the voice; the English one comes clean (for the
  page's caption track) and with burned-in subtitles.
- D5 on the landing page's slot list offers the party or "the moment of the choice". The party
  is an ending, so the still is the choice in the burning ballroom.

## Measured

- `check --json`: 0 errors; lint warnings kept on purpose: `nested_media_start_basis_ambiguous`
  (the clip starts are scene-local, as intended) and `timeline_track_too_dense` (the subtitle and
  placeholder-label files hold one clip per cue or shot).
- Render: 1920 × 1080, 30 fps, 74.7 s (2240 frames), H.264 + AAC; about a minute at draft quality.
- Cuts looked at frame by frame at 399/400/401, 719/720, 1033-1040, 1359/1360, 1919/1920: flash,
  bars, the 8 black frames before the drop and the black after the hit sit where `SPEC.md` says.
- Phone-width sheet (360 px): every title, the call to action and the URL read; the genre line
  under the title is the smallest (quiet on purpose).
- Sound of the mastered animatic: -15.0 LUFS integrated, true peak -0.9 dBTP (the limiter is now
  set 0.5 dB lower), no clipping. Per bar: act 1 starts at -38 dB RMS and the climax sits at
  -18 dB; Laub's lines are 3 to 6 dB over the bed under them.

## Not checked

- **Nobody has heard the sound.** Loudness, peaks and where hits land are measured; whether the
  two music cuts are musical (the key and the phrase across each jump), whether the horn stand-in
  sounds like a hunting horn, and how the voice sits were not judged by ear. Listen once before
  anything is published.
- The capture recipes have not run (see `README.md`, "Capture").
- Grades: planned in `SPEC.md`, applied in phase 2 on real footage.

## Weakest points

- Everything visual is still a card. The cut is built on bars, so real footage of other lengths
  (the 3.5 s shift, the 5.2 s arrival shot) has to be trimmed or sped to its slot.
- The game's look is modest; act 3 will live from motion, fire and the cut, not from detail.
  If the fights read weakly at 1.33 s a shot, give the Schuldbuch a whole bar and drop s16b.
- The horn and the hounds are field recordings, not the game's own synthesised sounds. Recording
  the game's audio output in real time (horn, fire, the shift) would fit better; it needs its own
  short session.
- "1796" is a card of four old-style figures; it is set larger than the other cards to hold.

## Kept warnings

`nested_media_start_basis_ambiguous`, `timeline_track_too_dense` (see above).
