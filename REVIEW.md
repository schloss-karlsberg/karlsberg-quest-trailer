# Review: trailer v2 (the action cut)

## What changed from v1

- **Shape.** A 9 s quiet open, the slip as the first hit, three waves on the music's phrases
  (the palace and the Schuldbuch; the night and the hunt; the fire and the stone), a stop to near
  silence with one image and one line, then the last phrase as the fastest montage, black, the
  title, a button, the date. 73.0 s, 64 shots (v1: 74.7 s, 32).
- **Cutting.** Shot length falls from 3.5 s to 0.3 s. From the slip on, every cut is on the bar
  grid of the music (45 frames) or on a beat inside it; the four eras of the fixed view sit one
  beat each. Three frames of black before the hunt breaks loose.
- **New footage** (v0.16.1): the flight over the forest, the Pikeur's charge, the pack at full run
  without the disc bug, the pack at the lens, Irrlichter banned, Nebellinge, the duel on an arc,
  the crash-in on the Strohmann, the fire as a time-lapse, the run through the burning ballroom,
  the Steinbrecher, the Steinfresser in 2x slow motion (stepped at 1/60 s per frame, so every
  frame is a real simulation step), the Wirbel.
- **In the composition.** Shake (six fixed frames, 3 % punch) on eleven hits, a soft warm flash on
  three of them, kinetic cards on the drum („Ein Schloss.“ / „Eine Nacht.“ / „Ein Feuer.“),
  embers drifting over the fire and across the cut to the title, a title that burns in, the bars
  punching in on the slip.
- **Sound.** A driving 160 BPM orchestral loop from the slip, the quiet piece of v1 only under
  the open and the end; braams, a sub drop, whooshes; the game's own horn, pack, sweep and
  collapse. Real silence before the title, before the button and before the date.
- **Laub.** Four lines instead of five, the last one alone before the final montage.
- **The end.** Title with the question under it, the button, „Winter 2027“ / "Coming Winter
  2027", „Vorabversion jetzt kostenlos im Browser spielen“, the landing page's URL, the palace
  model's attribution.

## Measured

- `check --json`: 0 errors; kept warnings as before, plus `clip_media_fit` on two sounds that are
  a few hundredths shorter than their slot.
- Two full passes: every shot's middle frame and first frame looked at, then the fixes (a montage
  shot with the old disc bug replaced; three night shots recaptured on the fixed build and
  scanned: no disc frames; the English date line made to fit; the stop made quieter; the
  attribution held long enough).
- Cards hold 0.9 s for two words. The shortest shot is 9 frames (0.3 s); only the fixed view goes
  down to one beat (11 frames) per era, and those four share one framing.
- Full-frame flashes: three in the film (9.0 s at 55 %, 27.0 s at 30 %, 49.5 s at 25 %), each
  fading within 0.2 s; nothing repeats faster than once in several seconds. The Bannlicht and the
  fire are bright in the footage itself.
- Measured on the exported file: luminance steps of more than 10 % of full range between two
  frames: 35 in the film, never more than one opposing pair (one flash) inside any second.
- Sound: -15.1 LUFS integrated, true peak -2.9 dBTP, no clipping (`trailer-de.mp4`); the
  half-second profile of the draft shows the open at
  -46 to -30 dB RMS, the drive at -21 to -15, the stop at 45 s falling to -33 between the hit and
  Laub's line, and -33 / -43 dB in the silences at 61.5 s and 65.0 s.

## What a person should listen for (nobody has heard v2)

1. **9.0 s, the slip.** The quiet strings stop and the driving piece starts under a riser, a braam
   and a hit. Is it one gesture, or does the new music seem to start from nowhere?
2. **11.3-14.4 s.** „Sommer 1789. Atmen Sie.“ over the drive (ducked 4 dB). Every word?
3. **15.0, 21.0, 33.0 s, the cards.** A bass hit on each. Do they sit on the music's downbeat, or
   flam against it?
4. **23.3-26.9 s.** Laub's three short sentences, the horn from 25.0 s. Is „Hören Sie das?“ clear
   under the horn, and does „Jetzt laufen sie.“ end before the music opens at 27.0 s?
5. **27.0 s.** The music's own step up plus a low hit and the pack. Too much at once?
6. **45.0 s, the stop.** The loop is cut on a phrase end with a hit and a short sub. Does the cut
   sound meant, and is it really quiet behind „Das ist nicht das Feuer. Das ist schlimmer.“?
7. **47.6-49.5 s.** The riser into the last phrase: does its crash land on 49.5 s?
8. **49.5-61.5 s.** The loop's last two phrases. They end where the file ends: is there a click
   or an unfinished note at 61.5 s before the silence?
9. **62.0 s, the title hit**, and **67.0 s, the date hit**: weight without distortion? The date
   hit measured as the loudest half second of the first draft and was taken down.
10. **65.4-66.5 s, the button.** The game's baying pack swelling to a cut. Does it read as a scare
    or as noise?
11. The end: the quiet tail of the first piece under the date card. Does it clash with the key
    of the driving piece before it?

## Weakest points

- The cut was made by measurement, not by ear and not at speed: I checked frames, not rhythm.
  Someone should watch it once at full speed for shots that confuse.
- No speed ramps inside shots; the one slow-motion shot runs at a constant 2x.
- The pull-back image is a still with a slow push; it is the plainest picture in the film.
- The Steinbrecher's throw itself is not clearly in the shot (wind-up, ring and dodge are).
- The montage reuses takes from the waves (other moments of them); a few more unique shots
  would make it richer.
- Embers are small and few; they are felt more than seen.
- The 1796 material still reads weaker than fire and snow.

---

# Review: trailer v1 (the first cut)

## Creative calls

- Storyline A, „Das Wasser erinnert sich“; B (one fixed view through the eras) and C (the pack)
  are in `STORYLINES.md`. B's fixed view is the last bar before the hit and both hero loops.
- The past is in 2.39:1, today in full 16:9: the bars close on the time slip and are gone when
  the film returns to the spring. Barlow for today and the call to action, the game's Fell types
  for everything from the 1790s. Era cards sit in the upper third on a soft dark backing.
- Music: one CC0 orchestral piece at 90 BPM cut to 28 bars; the film jumps two levels in it (at
  the slip and at the chase) and ends on the piece's own final hit.
- Five lines of Laub, all still spoken in the game. The line the game no longer plays is out;
  „Die Lichter sind aus. Hören Sie das? Jetzt laufen sie.“ replaces it and the short pick-up, and
  its middle sentence answers the horn.
- The horn, the baying pack, the shift sweep and one collapse are the game's own synthesised
  sounds, recorded from its audio output. Forest, water, wind, fire, hits and risers are CC0
  field recordings and effects: the game's own ambience measured 15 to 25 dB quieter.
- HUD in two shots only (the ring and the Bannlicht), with vitals and boss bar, enlarged so it
  reads in a trailer. The other fight shots are HUD-free.
- English: `trailer-en.mp4` is clean for the page's caption track; `trailer-en-subtitled.mp4`
  has the subtitles burned in.
- D5 is the choice in the burning ballroom (Hanne and the three marked things), not the party.

## Changed against the plan

| Planned | Became | Why |
| --- | --- | --- |
| s07: the game's `ankunft` shot | an own crane move to the gate | the palace stayed small in the game's shot |
| s11: HUD shot of the sniffing patrol | a close shot without HUD | story staging put chapter cards and tracker rows over it |
| s19: the Prunktreppe | the run across the burning court | the stair rendered almost black |
| s13: Pikeur in the chase | hounds only; side view cut to its clean 40 frames, front view punched in 1.3× | the black-disc bug (below) |
| seven HUD shots | two | the rest read better without |
| hero loop: five eras dissolving | one locked-off night, plus a fire variant | the landing page's slot list |
| still D2 (phone viewfinder) | not delivered | the viewfinder would not open through the debug hooks |

## A bug found in the game

Running hounds (hunt state `chasing`) draw a **black disc, with a white bloom halo when bloom is
on**, at the pack on roughly every second frame, with and without the Pikeur. It also showed on
one frame near the mounted Pikeur. `scripts/capture/recipes.mjs` (s13a) has the set-up that
reproduces it. Worth a task in the game.

## Measured

- `check --json`: 0 errors. Kept warnings: `nested_media_start_basis_ambiguous` (clip starts are
  scene-local, as intended), `timeline_track_too_dense` (the subtitle file holds one clip per
  cue).
- Renders: 1920 × 1080, 30 fps, 74.67 s (2240 frames).
- Frames looked at: every shot's middle frame, the cuts at 399/400, 1030-1040, 1360, 1840-1910,
  1920-1960, the end card, the era cards, both hero framings, all 17 stills.
- Sound of the mastered trailer: integrated loudness and true peak are in the final report and
  can be re-measured with `scripts/hf.sh audio export/trailer-de.mp4 --only loudness --json`.

## What a person should listen for (nobody has heard the mix)

1. **13.3 s, the slip**: the music jumps from its quiet introduction into a later phrase under a
   riser, a hit and the game's sweep. Does the jump sound like one piece of music, or like a
   splice? Is the hit too loud against Laub's line that starts at 14.2 s?
2. **30.7-34.7 s**: Laub's three short sentences over the horn. Is „Hören Sie das?“ audible over
   the horn (the horn starts at 31.55 s), and is there a clear breath of near silence before the
   drop at 34.67 s?
3. **34.67 s, the drop**: the second music jump, into the climax. Same question as at the slip.
4. **The horn itself (31.5-34.4 s)**: it is the game's synthesised Parforcehorn. Does it read as
   a hunting horn, and does it clash with the key of the music under it?
5. **Laub over the climax (50.9 s and 56.6-63.2 s)**: is every word intelligible? The music is
   ducked by 5 dB under the long line.
6. **The fight sounds (41-45 s, 49.6 s, 57-61 s)**: swings, a low hit on the Bannlicht and stone
   crumbling were placed by frame, not by ear. Do they land on the blows or beside them?
7. **64.0 s, the final hit**: the piece's own last chord plus a low boom, then the spring. Is the
   silence after it long enough, and is the water audible under the tail?
8. **Laub's voice colour**: the game's "brass ring" filter was rebuilt with FFmpeg from the
   game's parameters. Compare with the voice in the game; it should sound like the same compass.
9. Overall: is the voice level even from line to line, and does the end not sound cut off at
   74.6 s?

## Not checked

- The sound, by ear (above).
- Playback of the WebM loops in Safari; the MP4s are the safe path.
- The stills' focus points are estimates from contact sheets, not tried in the page's crops.

## Weakest points

- s13b: the punch-in loses the pack; the chase lives from the side view and the sound.
- s21/s22: the Steinfresser read as a pile of blocks at trailer speed; the ring carries the shot.
- s01: the group is small in the frame; the stamp and s02 carry the idea.
- O1 and J5: the present-day view from the spring is a wall of trunks, and the 1796 court is
  bare. They are honest pictures of the game, not strong ones.
- The game's see-through dither on the visitor is visible in s21 (the camera is close).
- The closing image is dark even after a lift of 0.85 stops; the title reads, the spring barely.
