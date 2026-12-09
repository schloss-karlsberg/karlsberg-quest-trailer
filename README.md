# Karlsberg Quest: intro trailer, hero loop and stills

A HyperFrames project (HTML rendered to video) for the landing page of
[Karlsberg Quest](https://schloss-karlsberg.github.io/karlsberg-quest/), a free, open-source
action RPG for the browser set on the real Karlsberg near Homburg.

**Status: phase 1 (animatic).** The cut, the titles, the captions and the sound are in place;
every picture is still a labelled placeholder (`PLATZHALTER · S07 · 1789`). Phase 2 captures the
real footage from the game and replaces them. `export/` currently holds the animatic so the
landing page can wire its players; `export/manifest.json` says `"status": "animatic"`.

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

`scripts/hf.sh` runs the HyperFrames CLI with usage telemetry off. Needs Node.js 22.19+ and FFmpeg.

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
from the game checkout (`KQ_REF`, default `../kq-intro-ref`). The mix lives in `index.html`
(`data-volume`, `data-automation`); `scripts/export.mjs` masters the result to -15 LUFS / -1 dBTP.

## Capture (phase 2)

Only one browser with the game may run on this machine at a time, and it overheats easily: run a
session, let it finish, check `uptime`, then the next. The runner waits while the load average
is 8 or more.

```sh
# once: a production build of the game's current main, in a throwaway worktree
git -C ../karlsberg-quest fetch origin && git -C ../karlsberg-quest worktree add --detach ../kq-intro-ref origin/main
(cd ../kq-intro-ref && pnpm install && pnpm build)

lsof -i :5391 || node scripts/capture/serve.mjs &          # static server for ../kq-intro-ref/dist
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

The recipes (`scripts/capture/recipes.mjs`) were written from the game's source at
`origin/main` 89394a0b and have **not been run yet**. Things the probe has to confirm, in the
order they are likely to bite:

1. the tour group for s01/s02/J1 (`kq.walk.demo`, `snap`, the leash) and that walkers within
   25 m of the camera animate (people are hidden beyond 60 m);
2. `kq.story.goto(...)` + `flush()` + `setEra` for the staged scenes (the court cast, the
   sniffing patrol of k2_2, Hanne in the Festsaal of k3_4, the Steinfraß of k4_4);
3. the camera takeover surviving each set-up (it is released on every era change and shift);
4. `kq.combat.windup` attack names for the Schuldbuch and the Strohmann, and the timing of the
   dodge, the Bannlicht and the Wuchthieb in s15-s16, s18b, s22;
5. interiors on the upper floor (`kq.interiors.enter`) with a taken camera;
6. late models popping in: every recipe waits, but watch the first frames of each take;
7. `kq.scenery.windows('KB-B01', true)` for the lit windows of the February night;
8. the page-screenshot path for the HUD shots (CSS effects run on wall clock).

Never capture the endings (the `enden` chapter, `?party=`, `kq.party`), and never frame the tour
guide's face: the group is shot from behind.

After the capture: delete the `platzhalter` host from `index.html`, re-cut to the footage, grade
each clip with `scripts/hf.sh media-treatment` (the grades are in `SPEC.md`), run the check and the
review sheets, then `node scripts/export.mjs`.

## Shot list

Times in seconds; all cuts on bar lines (80 frames) or half bars.

| Shot | Start | Length | Era | Place | Shows | Camera | HUD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| s01 | 0.00 | 2.67 | today | Forest path, tour leg t9 (≈700,−700) | The tour group walking away through gold beech wood, seen from behind at 18–25 m; low sun through the trunks. | Slow dolly forward at walking pace, eye height 1.5 m, 35 mm feel (fov 50). | off |
| s02 | 2.67 | 2.67 | today | Same leg, 8 m behind the last walkers | Backs and rucksacks of the group, leaves on the path; nobody identifiable, the guide far ahead and turned away. | Handheld-like follow from behind, slightly above (2.2 m), fov 45. | off |
| s03 | 5.33 | 2.67 | today | Palace plateau today (1216,−1114) | Sandstone blocks and benches in the clearing where the palace stood; the visitor (red jacket, green rucksack) walks in from the left. | Lateral track right to left, 1.2 m high, fov 45. | off |
| s04 | 8.00 | 2.67 | today | Plateau from the air (1130,−1125 → look east) | The ghost of the palace over today's forest floor: the Konfidenzansicht draws the 1789 building, dithered, on the clearing. | High crane down, 60 m → 35 m above ground, pitch −40°; the ghost eases in during the shot. | off |
| s05 | 10.67 | 2.67 | today | Karlsbergquelle (1059.3,−833.1) | The stone trough and the water; the visitor crouches at the basin, the brass compass glints in the water. | Low push-in over the visitor's shoulder towards the water, fov 40. | off |
| s06 | 13.33 | 2.67 | today→1789 | Karlsbergquelle, facing the palace hill (yaw 88) | The time slip itself: the scan wave turns the wood into points, the hill opens, the palace rises out of the ground (kq.fx.shift, 3.5 s, cut to its best 2.67 s). | Locked-off behind the visitor, fov 60; the game's own effect does the move. | off |
| s07 | 16.00 | 5.33 | 1789 | Arrival view from the spring to the Corps de logis | The rise over the slope and the push towards the palace front in summer light (the game's `ankunft` cinematic, 5.2 s). | The cinematic's own camera. | off |
| s08 | 21.33 | 2.67 | 1789 | Ehrenhof (1222,−1118), from the gate (1192,−1114) | The standing palace from the court of honour: cream façades, red roofs, guards and court people; the visitor walks in with the staff. | Low tracking shot behind the visitor, 0.9 m high, tilt up to the façade, fov 55. | off |
| s09 | 24.00 | 2.67 | 1793-02 | Park fence / Apfelallee (1672,−408 → 1488,−572) | Blue snow night, bare trees, frost fog; the visitor walks with the lit lantern, a warm pool of light on the snow. | Side tracking shot at 6 m, fov 45; lantern is the only warm colour. | off |
| s10 | 26.67 | 2.67 | 1793-02 | Patrol centre (1488,−572) | Yellow eyes at knee height in the fog, then three smoke hounds crossing; the lantern goes out, the visitor drops to a crouch. | Over-the-shoulder from behind the crouched visitor, long lens (fov 30). | off |
| s11 | 29.33 | 2.67 | 1793-02 | Same patrol, 4 m from the lead hound | A hound lifts its head and sniffs two body lengths from the crouched, dark visitor. HUD ON: the patrol chip („Schnüffelt · still“) and the stance. | Low side angle between hound and visitor, fov 40. | on |
| s12 | 32.00 | 2.67 | 1793-02 | Hang above the Orangerie (1188,−1070) | The Pikeur on his horse in the fog, the horn up; five hounds turn and start to run. | Slow push towards the rider silhouette, fov 35; last 6 frames go to black in the edit. | off |
| s13a | 34.67 | 1.33 | 1793-02 | Slope to the Weiher (1188,−1070 → 819,−875) | The chase: the visitor sprints downhill through snow with the lantern, the pack behind. | Side tracking, 8 m, fov 50, fast. | off |
| s13b | 36.00 | 1.33 | 1793-02 | Same run | From the front: the visitor runs at the camera, ember eyes closing in behind. | Camera retreats in front of the runner, fov 40. | off |
| s14 | 37.33 | 2.67 | 1789 dusk | Bauplatz (1276,−1228) | The Schuldbuch opens: a giant ledger, covers towards the visitor, page pinions beating, wax-seal eye. | Low wide angle from behind the visitor up at the boss (intro, 2.6 s), fov 60. | off |
| s15a | 40.00 | 1.33 | 1789 dusk | Same fight | Readable telegraph: the red ground ring fills under the visitor. HUD ON (boss bar, vitals). | Gameplay camera, third person, zoom 4.5. | on |
| s15b | 41.33 | 1.33 | 1789 dusk | Same fight | The dodge roll out of the ring as the blow lands. HUD ON. | Gameplay camera. | on |
| s16a | 42.67 | 1.33 | 1789 dusk | Same fight | The Bannlicht: a burst of light from the raised hand breaks the seal. | Gameplay camera, slightly closer (zoom 3.2). | on |
| s16b | 44.00 | 1.33 | 1789 dusk | Same fight | The staff blow (Wuchthieb) into the open book; pages fly. | Gameplay camera. | on |
| s17 | 45.33 | 2.67 | 1793-07 | Avenue in front of the Ehrenhof (1125,−1120, yaw 90) | The palace burning at night: window glow, flame tongues, smoke columns, embers; fire clock ≈175. | Slow push along the avenue towards the gate, fov 50. | off |
| s18a | 48.00 | 1.33 | 1793-07 | Ehrenhof (1222,−1122) | The Strohmann: bound sheaves burning at head and flail ends, between the burning wings. | Low angle from behind the visitor, fov 55. | off |
| s18b | 49.33 | 1.33 | 1793-07 | Same fight | The flail comes down, the visitor rolls under it; ring telegraph on the cobbles. | Gameplay camera, zoom 4.5. | off |
| s19 | 50.67 | 2.67 | 1793-07 | Prunktreppe (room B01.1.eg-prunktreppe) | Inside: the great stair burning, Glutlinge on the lower flight; the visitor runs up. | Follow from below, tilt up the stair, fov 60. | off |
| s20 | 53.33 | 2.67 | 1793-07 | Festsaal (room B01.2.og-festsaal) | The ballroom: smoke under the ceiling, pale rectangles on the walls, fire at the doors; Hanne stands in the middle with a door handle. No choice UI, no outcome. | Slow push from the door along the hall axis (u 0.1 → 0.35), fov 55. | off |
| s21 | 56.00 | 2.67 | 1796 | Taleingang (508,−900) | 1796: roofless guard houses, carts, cold low sun; three Steinfresser (rock brutes with crystal hearts) turn towards the visitor. | Wide, low, slow push from behind the visitor, fov 50. | off |
| s22a | 58.67 | 1.33 | 1796 | Same fight | A Steinfresser's stomp: wind-up and the red ring. HUD ON. | Gameplay camera, zoom 4.5. | on |
| s22b | 60.00 | 1.33 | 1796 | Same fight | The Wuchthieb breaks the crust: slabs off, the bare heart glows. HUD ON. | Gameplay camera, closer. | on |
| s23a | 61.33 | 0.67 | 1789 | Avenue, fixed view of the palace front (1138,−1120, yaw 90, pitch 2) | Era flash 1/4: the palace in summer. | Locked-off, identical in s23a–d and in the hero loop. | off |
| s23b | 62.00 | 0.67 | 1793-02 | Same view | Era flash 2/4: snow night, lit windows. | Locked-off. | off |
| s23c | 62.67 | 0.67 | 1793-07 | Same view | Era flash 3/4: the palace burning. | Locked-off. | off |
| s23d | 63.33 | 0.67 | 1796 | Same view | Era flash 4/4: the roofless ruin. | Locked-off. | off |
| s24 | 64.00 | 10.67 | today, dusk | Karlsbergquelle (1060.4,−836.3, yaw 202, pitch −12) | Quiet closing image: the spring at dusk, still water in the trough, leaves drifting; nobody in frame. The title sits on it. | Very slow push-in (1.00 → 1.06 over 10.7 s); darker upper two thirds for the title. | off |

Besides the trailer: the hero loop (`loop` in the `blick` session: the February night, lit
windows, snow, the visitor small with the lantern, a locked-off camera, 12 s seamless) and 17
stills at 2560 × 1440 for the landing page's slots (`stills-meta.json`; H1 is the loop's first
frame, H2 its 4:5 crop, T1 a frame of the trailer).
