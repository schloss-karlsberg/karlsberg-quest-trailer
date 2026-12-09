# Review (final cut)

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
