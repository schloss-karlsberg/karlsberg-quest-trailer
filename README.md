# Karlsberg Quest: intro trailer, hero loop and stills

A [HyperFrames](https://hyperframes.heygen.com) project (HTML rendered to video) that makes the
75-second intro trailer, the two hero loops and the stills for the landing page of
[Karlsberg Quest](https://schloss-karlsberg.github.io/karlsberg-quest/), a free, open-source
action RPG for the browser set on the real Karlsberg near Homburg (Saarland).

- The game: [schloss-karlsberg/karlsberg-quest](https://github.com/schloss-karlsberg/karlsberg-quest),
  played at https://schloss-karlsberg.github.io/karlsberg-quest/
- The landing page that shows the results:
  [schloss-karlsberg/schloss-karlsberg.github.io](https://github.com/schloss-karlsberg/schloss-karlsberg.github.io),
  live at https://schloss-karlsberg.github.io/

**What is in this repository and what is not.** Here: the composition (`index.html`,
`compositions/`), the words per language, the shot list, the capture and export scripts, the
prepared audio (CC0 music and effects, the game's own CC0 synthetic voice clips and recorded game
sounds, all listed in `CREDITS.md`), the fonts with their licences, the captions and the export
manifest. **Not here** (too large; all git-ignored): the captured frame sequences and footage
clips, the renders and the exported videos. A fresh clone therefore cannot render the film as it
is: re-capture the footage from the game as described under [Capture](#capture-phase-2), or take
the finished trailers, hero loops and stills from the landing page repository, where they are
served from `site/media/` (sources of the stills in `media/`).

**Status: final.** All footage and stills were captured from a production build of the game
(`origin/main` 583258fa, after v0.15.2) on its highest graphics tier; `export/manifest.json`
describes the deliverables.

| File | What |
| --- | --- |
| `STORYLINES.md` | three possible films; A is built |
| `SPEC.md` | the director's brief: look, type, motion, every shot by frame, the words, the music edit |
| `shots.json` | the shot list as data (32 clips, 2240 frames) |
| `index.html`, `compositions/` | the composition: seven scenes, the 2.39:1 bars, the subtitles |
| `variables/` | the words per language (`de`, `en`, `en-clean`, `de-untertitelt`) |
| `assets/` | fonts, audio, footage clips (`assets/footage/<shot>.mp4`) |
| `scripts/` | audio preparation, capture, assembly, export |
| `REVIEW.md` | what was checked, what is weak |
| `CREDITS.md` | every asset with source and licence |

## Preview

```sh
scripts/hf.sh preview --background --no-open    # prints http://localhost:<port>/#project/karlsberg-quest-intro
scripts/hf.sh preview --stop
```

`scripts/hf.sh` runs the pinned HyperFrames CLI (`npx hyperframes@0.10.27`) with usage telemetry off. Needs Node.js 22.19+ and FFmpeg.

## Check and render

```sh
scripts/hf.sh check --json                      # lint, runtime, layout, contrast, craft, audio
scripts/hf.sh snapshot --review -o tmp/review   # beat sheet, cut strips, phone-width sheet
scripts/hf.sh render --quality draft --workers 2 --variables-file variables/de.json -o renders/animatic-de.mp4
node scripts/export.mjs                         # delivery renders of all variants + everything in export/
node scripts/export.mjs trailer vtt manifest    # single steps; see the header of scripts/export.mjs
```

One composition, three renders: `variables/de.json` (German, no subtitles),
`variables/en-clean.json` (English titles, no burned-in subtitles: the page switches on
`trailer-en.vtt`), `variables/en.json` (English titles and burned-in English subtitles).
`variables/de-untertitelt.json` burns German subtitles in, if ever wanted.

The film is 28 bars of 90 BPM: one bar is 80 frames. Keep cuts on multiples of 80 (or 40) frames.

## Audio

`scripts/fetch-sources.sh` downloads the raw music and effects (all CC0) into `tmp/`;
`scripts/prep-audio.sh` cuts, shapes and levels them into `assets/audio/` and takes Laub's lines
from a checkout of the game repository (`KQ_REF`, default `../kq-intro-ref`). The mix lives in `index.html`
(`data-volume`, `data-automation`); `scripts/export.mjs` masters the result to -15 LUFS / -1 dBTP.

## Capture (phase 2)

You need a checkout of the game repository with a production build. The scripts find it through
`KQ_REF` (default: a sibling directory `../kq-intro-ref`) and expect the build served at `KQ_URL`
(default `http://127.0.0.1:5391/`). Capture is heavy on the GPU: run one session at a time, with
no other browser running the game. The runner waits while the load average is `KQ_MAX_LOAD`
(default 8) or more.

```sh
# once: a production build of the game's current main, next to this project
git clone https://github.com/schloss-karlsberg/karlsberg-quest.git ../kq-intro-ref
(cd ../kq-intro-ref && pnpm install && pnpm build)
# or point KQ_REF at an existing checkout of the game repository: export KQ_REF=/path/to/checkout

node scripts/capture/serve.mjs &                            # static server for $KQ_REF/dist on port 5391
node scripts/capture/run.mjs --list                         # the plan, no browser
node scripts/capture/run.mjs --session probe                # 640x360, 6 frames per recipe: fix what breaks
node scripts/capture/run.mjs --session heute                # then one session at a time:
                                                            # heute hof nacht kampf brand bruch blick stills
node scripts/capture/assemble.mjs                           # frames → footage/takes/*.mp4 and assets/footage/*.mp4
```

How it works: a headed Chromium on the GPU (ANGLE/Metal), a fresh profile, one page, the game
opened with `?notitle&nosave&fresh&manual&idle&holdvisuals&preserve&q=high`. In that mode the
game only moves when stepped. `scripts/capture/page-kit.js` advances it by two fixed ticks
(2 × 1/60 s) per output frame, presents each tick once, and reads the canvas in the same task, so
footage is 30 fps however slowly a frame renders. Cameras are keyframed through the game's own
camera takeover (`kq.ctx.cinematic.takeCamera`), input through `kq.ctx.input.simulate`. Canvas
frames carry no HUD at all; the seven HUD shots are page screenshots after the stepped draw.
In-points per shot go into `footage/cut.json` (`{ "s17": { "in": 12 } }`).

The recipes (`scripts/capture/recipes.mjs`) have been run against `origin/main` 583258fa
(about 12 minutes of browser time in short sessions, including probes and retakes). The file
keeps the first drafts and, below them, the revisions that held (`OVERRIDES` and the second
round of stills). What the passes taught:

- A shot run on its own must set its era itself; `kq.story.goto` resets the era to today.
- `kq.walk.demo({ r: 400 })` + `kq.walk.snap('fuehrung', '<stop>')` gives the tour group without
  the story; stand within 220 m or the walkers are hidden.
- The game's own arrival shot (`ankunft`) shows the palace small; s07 is an own crane move.
- A boss is brought into the frame with `kq.combat.place(id, x, z)`; `kq.combat.windup(id,
  undefined, p)` gives the ring. HUD shots are page screenshots with the UI root zoomed 1.6×
  and set inside the 2.39:1 frame (`HUDCSS`).
- The great stair read as black in the fire; s19 became the run across the court.
- **A game bug:** running hounds draw a black disc with a bloom halo on about every second
  frame (with or without the Pikeur, bloom on or off). The edit uses the clean first 40 frames
  of the side view and punches in on the front view. One frame of s12 (37) was replaced by its
  neighbour for the same reason.
- `kq.photo.open()` and the N key do not bring up the phone's viewfinder outside the tour's own
  flow, so the still for slot D2 is missing.

`scripts/capture/record-audio.mjs` records the game's synthesised sounds in real time (horn,
pack, shift sweep, fire) into `footage/audio/`.

Not in git (too large, all reproducible from the capture): `footage/frames/`, `footage/takes/`,
`assets/footage/*.mp4`, `export/*.mp4`, `export/*.webm`. `footage/cut.json` holds each shot's
in-point; `node scripts/capture/assemble.mjs --clips-only` rebuilds the clips.

Never capture the endings (the `enden` chapter, `?party=`, `kq.party`), and never frame the tour
guide's face: the group is shot from behind.

## Use-case loops (the landing page's „Was du tust“)

Five silent, seamless loops of about 6 s in `export/usecases/` (index: `usecases.json`), built by
`node scripts/usecases.mjs` from the capture sessions `usecases` and `usecases-foto`:

```sh
node scripts/capture/run.mjs --session usecases        # Gehen, Schleichen, Kämpfen, Wählen (1920 x 1080)
node scripts/capture/run.mjs --session usecases-foto   # Fotografieren (the viewfinder UI at device scale factor 2)
node scripts/capture/run.mjs --session d2              # the still for slot D2, 2560 x 1440
node scripts/usecases.mjs                              # loops, renditions, posters, usecases.json, seam check
```

| Loop | Era, place | Shows | Camera | How it closes |
| --- | --- | --- | --- | --- |
| `gehen` | today, the clearing where the palace stood (path at 1195-1215, -1118) | the visitor walks along the path, November light between the trunks | locked-off, fov 36 | the walker is out of frame at both ends; 0.4 s dissolve of the empty wood |
| `fotografieren` | today, the tour's deer stop (698, -773), reached by playing the tour to beat `t10` | the phone's viewfinder at 2x, doe and fawn grazing, one lifts its head | the game's phone view, held | 1 s dissolve between two grazing moments |
| `schleichen` | February 1793, park (1452, -640) | crouched, lantern out; a hound of smoke trots past and off into the fog | locked-off, fov 42 | the hound enters from outside and is far off at the end; 0.4 s dissolve |
| `kaempfen` | 1789 at dusk, north of the building site (1275, -1247) | the Schuldbuch's red ring, the roll out of it, the Bannlicht, the walk back in, the Wuchthieb | fixed, from the side, fov 50 | a 6 s cycle of inputs played twice, the second kept; 0.4 s dissolve |
| `waehlen` | 28 July 1793, Festsaal | flames at the windows, sparks, Hanne, three things marked on the floor; no UI | locked-off, fov 56 | 1 s dissolve |

Captured with the game's film grain off; `kaempfen` and `waehlen` show the palace reconstruction
(`palace: true` in `usecases.json`: the CC BY-SA line applies). What these takes taught: movement
keys are relative to the player's view, not to a taken camera; straight behind a locked target the
game draws the visitor see-through, so the fight is shot from the side; a patrol beat's `speed`
is a multiplier of the sentry walk; the phone's viewfinder opens only inside the tour's own flow
(`follow` to `t10`, let the deer close-up play out, then `kq.photo.open()`).

## Shot list

Times in seconds; all cuts on bar lines (80 frames) or half bars.

| Shot | Start | Length | Era | Place | Shows | Camera | HUD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| s01 | 0.00 | 2.67 | today | Forest path, tour leg t9 (≈700,−700) | The tour group far ahead on the forest path in gold beech wood, seen from behind. | Slow follow at walking pace, eye height 1.7 m, fov 50. | off |
| s02 | 2.67 | 2.67 | today | Same leg, 8 m behind the last walkers | Backs and rucksacks of the group, leaves on the path; nobody identifiable, the guide far ahead and turned away. | Handheld-like follow from behind, slightly above (2.2 m), fov 45. | off |
| s03 | 5.33 | 2.67 | today | Palace plateau today (1216,−1114) | The clearing where the palace stood, light shafts between the trunks; the visitor (red jacket, green rucksack) walks through. | Lateral track right to left, 1.2 m high, fov 45. | off |
| s04 | 8.00 | 2.67 | today | Plateau from the air (1130,−1125 → look east) | The plan of the palace drawn over today's forest (the game's Konfidenzansicht): footprints in green and gold, a dithered block where the Corps de logis stood. | High crane down, 60 m → 35 m above ground, pitch −40°; the ghost eases in during the shot. | off |
| s05 | 10.67 | 2.67 | today | Karlsbergquelle (1059.3,−833.1) | The Karlsbergquelle: the stone trough, the visitor in front of it, the brass compass glinting in the water. | Low push-in over the visitor's shoulder towards the water, fov 40. | off |
| s06 | 13.33 | 2.67 | today→1789 | Karlsbergquelle, facing the palace hill (yaw 88) | The time slip itself (the game's own effect): the wood turns into points of light and the hill opens. | The game's over-the-shoulder camera; frames 30-109 of the 3.5 s effect. | off |
| s07 | 16.00 | 5.33 | 1789 | From the slope west of the palace (1062,-1080) down to the gate (1150,-1108) | The palace of 1789 in summer light: over the slope and down towards the gate pavilions and the court. | Crane move, 30 m to 7 m above ground, fov 50 to 44 (the game's own arrival shot showed the palace too small). | off |
| s08 | 21.33 | 2.67 | 1789 | Ehrenhof (1222,−1118), from the gate (1192,−1114) | The Ehrenhof: the palace front in low sun, the visitor walks in with the surveyor's staff. | Low tracking shot behind the visitor, 0.9 m high, tilt up to the façade, fov 55. | off |
| s09 | 24.00 | 2.67 | 1793-02 | Park, 1600,-470 | Blue snow night; the visitor walks with the lit lantern past a snowed-in wing. | Side tracking shot at 6 m, fov 45; lantern is the only warm colour. | off |
| s10 | 26.67 | 2.67 | 1793-02 | Park, 1452,-640 | Ember eyes in the fog, six hounds of smoke; the lantern goes out and the visitor crouches. | Behind the visitor, fov 38. | off |
| s11 | 29.33 | 2.67 | 1793-02 | Park, 1452,-640 | Close: the crouched visitor, the dark lantern at the belt, a hound of smoke two body lengths away. | Low side angle, fov 40. | off |
| s12 | 32.00 | 2.67 | 1793-02 | Hang above the Orangerie (1188,−1070) | The Pikeur on his horse in the fog, five hounds with ember eyes around him. | Slow push, fov 36 to 30. | off |
| s13a | 34.67 | 1.33 | 1793-02 | Slope to the Weiher (1188,−1070 → 819,−875) | The chase: the visitor sprints through the snow with the lantern, the pack behind. | Side tracking, fov 52. First 40 frames of the take (see REVIEW.md, the black disc). | off |
| s13b | 36.00 | 1.33 | 1793-02 | Same run | The runner from the front, lantern swinging. | Camera retreats in front of the runner; punched in 1.3x in the edit. | off |
| s14 | 37.33 | 2.67 | 1789 dusk | Bauplatz (1276,−1228) | The Schuldbuch opens: a giant ledger, covers towards the visitor, page pinions beating, wax-seal eye. | Low wide angle from behind the visitor up at the boss (intro, 2.6 s), fov 60. | off |
| s15a | 40.00 | 1.33 | 1789 dusk | Same fight | The telegraph: the red ring fills under the Schuldbuch. HUD on (vitals, boss bar; enlarged 1.6x and set inside the 2.39:1 frame). | High three-quarter view, fov 52. | on |
| s15b | 41.33 | 1.33 | 1789 dusk | Same fight | The dodge roll out of the ring. | Same camera. | off |
| s16a | 42.67 | 1.33 | 1789 dusk | Same fight | The Bannlicht opens the seal. HUD on (vitals, boss bar). | Low behind the visitor, fov 58. | on |
| s16b | 44.00 | 1.33 | 1789 dusk | Same fight | The Wuchthieb: the book spreads its page wings in a flash. | Same camera. | off |
| s17 | 45.33 | 2.67 | 1793-07 | Avenue in front of the gate (1128,-1128 to 1150,-1124) | The palace burning at night: flame tongues in every window, smoke columns, sparks. | Slow push along the avenue towards the gate, fov 50. | off |
| s18a | 48.00 | 1.33 | 1793-07 | Ehrenhof (1222,−1122) | The Strohmann between the burning wings, with the game's translucent figures of the looting crowd. | Low angle from behind the visitor, fov 55. | off |
| s18b | 49.33 | 1.33 | 1793-07 | Same fight | The flail's ring on the cobbles, the visitor rolls out of it. | Side view, fov 58. | off |
| s19 | 50.67 | 2.67 | 1793-07 | Ehrenhof, 1214,-1119 towards the door of the Corps de logis | The run across the burning court to the door (the great stair itself read as black and was replaced). | Low behind the runner, tilting up the burning front, fov 58. | off |
| s20 | 53.33 | 2.67 | 1793-07 | Festsaal (room B01.2.og-festsaal) | The Festsaal: fire at the tall windows, the chandelier, Hanne standing on the right, three things marked on the floor. No choice UI, no outcome. | Slow push from the door along the hall axis (u 0.1 → 0.35), fov 55. | off |
| s21 | 56.00 | 2.67 | 1796 | Taleingang (508,−900) | 1796: a roofless guard house, cold haze; Steinfresser (creatures of quarried stone) in front of the visitor. | Wide, low, slow push from behind the visitor, fov 50. | off |
| s22a | 58.67 | 1.33 | 1796 | Same fight | The stomp: red rings under the Steinfresser. | High three-quarter view, fov 52. | off |
| s22b | 60.00 | 1.33 | 1796 | Same fight | The roll back and the blow into the crust. | Same camera. | off |
| s23a | 61.33 | 0.67 | 1789 | Above the avenue, 16 m up (1112,-1117), looking east | Era flash 1/4: the palace in summer. | Locked-off, identical in s23a-d. | off |
| s23b | 62.00 | 0.67 | 1793-02 | Same view | Era flash 2/4: snow night, the windows of the Corps de logis lit. | Locked-off. | off |
| s23c | 62.67 | 0.67 | 1793-07 | Same view | Era flash 3/4: the palace burning. | Locked-off. | off |
| s23d | 63.33 | 0.67 | 1796 | Same view | Era flash 4/4: the stumps of the walls. | Locked-off. | off |
| s24 | 64.00 | 10.67 | today, dusk | Karlsbergquelle (1060.4,−836.3, yaw 202, pitch −12) | The Karlsbergquelle at dusk, nobody there; the title sits on it. | Very slow push-in, plus 6 % in the edit. | off |

Besides the trailer: two hero loops from one locked-off camera (`loop`: the February night
with every window lit, snow, the visitor small with the lantern; `loopfire`: the same view on
the night of the fire), each 12 s and seamless (the last 2 s dissolve into the first), with the
lower third darkened; and 17 stills at 2560 × 1440 for the landing page's slots
(`stills-meta.json`). H1 is the first frame of the encoded loop, H2 a 4:5 crop of the same
framing, T1 a wordless frame of the trailer.

## Credits

Every asset with its source and licence is listed in [`CREDITS.md`](CREDITS.md). Everything the
footage shows carries the game's own credits, and the palace reconstruction is CC BY-SA 2.0 DE:
its attribution line (in `CREDITS.md`) must accompany the trailer, the hero loops and every still
that shows the palace.

## Licence

No licence has been chosen for this repository yet; third-party material keeps its own licence
as listed in [`CREDITS.md`](CREDITS.md).
