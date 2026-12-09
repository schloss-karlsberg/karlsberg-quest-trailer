# SPEC: „Das Wasser erinnert sich“

> **Trailer v3.** The current trailer is the action cut with the story in it (93.5 s, 160 BPM).
> Its edit is the tables at the top of `scripts/build-v3.py`; its structure, words, sources, voice
> lines and shot list are in `README.md`, its review and story test in `REVIEW.md`. This document
> describes the first cut (v1) and the rules all cuts share (format, eras, grades, capture).

The director's brief for the trailer (storyline A in `STORYLINES.md`). Numbers, not adjectives.
The shot list as data is `shots.json`; the capture recipe of each shot is
`scripts/capture/recipes.mjs`.

```text
GOAL:    A stranger understands in 75 s: a real hill, a palace that is gone, one touch of water,
         five eras, things that hunt you; and wants to press "play" because it costs nothing.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, H.264 + AAC. German and English from one composition
         (variables/de.json, variables/en.json).
TIME:    74.667 s x 30 = 2240 frames = 28 bars of 90 BPM. One bar = 80 frames, one beat = 20.
         Act 1 bars 0-4 (0-13.33 s) · slip on bar 5 · act 2 bars 5-12 (13.33-34.67 s) ·
         drop on bar 13 · act 3 bars 13-23 (34.67-64 s) · final hit on bar 24 (64.0 s) ·
         title bars 24-27.
LOOK:    The medium is the game's own picture, nothing drawn on top except type.
         Ground for dips and bars #0a090b. Ink #f4efe6. One accent, lantern orange #f2a23a:
         the waymark tick of the opening stamp, the rule under the title, the call to action.
         Today: full 16:9, no bars, type in Barlow (a signage grotesque): stamp Barlow Condensed
         600, 40 px, +14 % tracking, caps; line Barlow 500, 84 px, -1 % tracking.
         The past: 2.39:1 (138 px bars, closing in 0.7 s on the slip), type in the game's own
         IM Fell English: era cards Fell SC 148 px, tagline Fell italic 76 px, title Fell SC 184 px.
         Grade per era (phase 2, media-treatment on each clip, never CSS filters):
         today neutral-warm, saturation 0.95; 1789 +6 % saturation, warm highlights;
         1793-02 cool, blacks lifted to ink blue, the lantern left alone; 1793-07 contrast +8 %,
         orange protected, shadows violet; 1796 saturation 0.8, slate shadows.
         Grain 3 % and vignette 8 % on everything in the past, none today.
OBJECTS: the tour group (15 walkers from behind; never the guide's face), the visitor (red jacket,
         green rucksack, red-white staff), the stone trough with the brass compass, the palace
         (cream fronts, red roofs) standing / lit in snow / burning / roofless, the lantern (the one
         warm light at night), smoke hounds with ember eyes, the Pikeur on horseback, the Schuldbuch
         (an open ledger with page wings and a wax-seal eye), the Strohmann (burning sheaves), the
         Steinfresser (rock with a crystal heart), Hanne in the ballroom.
MOTION:  type enters once and then stands dead still: stamp = tick scaleY 0→1 (0.22 s, power4.out)
         + text wipe (0.42 s, expo.out); modern line = blur 10→0 px in 0.2 s; era cards = a stamp
         (scale 1.14→1, blur 7→0 px, 0.2 s, power4.out), out by blur in 0.16 s; tagline = a wipe
         left to right in 0.75 s; title = per letter, 0.045 s apart, blur 6→0 px.
         Camera moves are captured in the game (keyframed, eased inOut); the edit adds none except
         the 6 % push on the closing image.
         Cuts are hard and on bar lines (frame multiples of 80; inside act 3 also on half bars).
         Four seams are marked: the slip (a warm flash, 0.3 s), the drop (8 frames of black
         before bar 13), the fire (an orange flash, 0.24 s), the hit (black, then the spring
         rises out of it in 1.3 s).
SHOTS:   frames · picture · words on screen · sound → hand-off          (HUD off unless noted)
  s01   0-80     the tour group far ahead in gold beech wood, from behind
                 · stamp „Karlsberg bei Homburg · heute“ 0.5-5.0 s · forest air, the music's quiet intro → cut
  s02   80-160   backs and rucksacks, 8 m, slightly above → cut
  s03   160-240  the clearing where the palace stood, the visitor walks through · „Hier stand ein
                 Schloss.“ 5.4-7.95 s · Laub from 6.6 s: „Hören Sie das? Nein, natürlich nicht.“ → cut
  s04   240-320  the plan of the palace drawn over the forest (the game's Konfidenzansicht), crane down → cut
  s05   320-400  the spring: push in to the trough, the compass glints · Laub: „Das Wasser. Es
                 erinnert sich an etwas.“ · stream, riser → THE SLIP (flash, hit, bars close)
  s06   400-480  the time slip (the game's own effect): the wood turns into points, the hill opens
                 · the game's shift sweep · Laub from 14.2 s: „Nicht fort. Nur zweihundert Jahre weiter …“ → cut
  s07   480-640  crane: over the slope and down to the gate, the palace in summer light · card
                 „Sommer 1789“ lands at 18.67 s on Laub's „Sommer 1789. Atmen Sie.“ → cut
  s08   640-720  the Ehrenhof, the palace front in low sun, the visitor walks in with the staff → cut to night
  s09   720-800  February 1793: snow, the lantern's pool of light · card „Februar 1793“
                 · night wind, steps in snow → cut
  s10   800-880  ember eyes in the fog, six hounds; lantern out, crouch → cut
  s11   880-960  close: the crouched visitor, a hound two body lengths away · growl · Laub from
                 30.75 s: „Die Lichter sind aus.“ → cut
  s12   960-1040 the Pikeur in the fog · the game's own horn · Laub: „Hören Sie das? Jetzt laufen
                 sie.“ · music stops, 8 frames black → THE DROP
  s13a/b 1040-1120  the chase: side view with the pack behind, then the runner from the front
                 · the game's baying pack → cut
  s14   1120-1200 the Schuldbuch opens → cut
  s15a/b 1200-1280  HUD ON (vitals, boss bar): the red ring fills; then the dodge roll → cut
  s16a/b 1280-1360  HUD ON: the Bannlicht opens the seal; then the Wuchthieb, pages flying → fire flash
  s17   1360-1440 the palace burning, from the avenue · card „28. Juli 1793“ · fire → cut
  s18a/b 1440-1520  the Strohmann between the burning wings; the flail's ring and the roll → cut
  s19   1520-1600 the run across the burning court to the door · Laub 50.9 s: „Hinauf. Jetzt, nicht gleich.“ → cut
  s20   1600-1680 the Festsaal: fire at the windows, the chandelier, Hanne, three things marked on
                 the floor (no choice UI, no outcome) · a collapse → cut
  s21   1680-1760 1796: a roofless guard house, Steinfresser · card „1796“ · Laub from 56.6 s:
                 „Das ist nicht das Feuer. Das ist schlimmer. …“ → cut
  s22a/b 1760-1840  the stomp's red rings; the roll back and the blow → cut
  s23a-d 1840-1920  one fixed view of the palace from above the avenue, one beat each: 1789,
                 February 1793, the fire, 1796 · Laub: „Dann frisst es der Berg.“ → THE HIT, black
  s24   1920-2240 the spring at dusk, nobody there · „Was hat das Feuer nicht gefressen?“
                 64.7-67.25 s · title 67.4 s · „Kostenlos im Browser spielen“ + URL from 69.33 s,
                 the palace model's attribution from 69.9 s · spring water, the music's tail
                 → fade to black 74.1-74.67 s
BANNED:  a dark void with small things in it; glow, particles, lens flares added in the edit;
         mesh gradients, glass cards; every title fading and sliding up; titles that drift after
         they land; corner brackets, fake HUD readouts (the only HUD is the game's own, in 2
         shots); three cards in a row; a logo in a corner; a slideshow of stills with zooms;
         invented quotes, reviews, awards, numbers; brand names; the endings (the whole `enden`
         chapter, the party); the tour guide's face or name; synthetic voices other than the
         game's own shipped clips.
QA:      frame 0: not black, the group readable as walkers at phone width.
         399/400/401: last frame of s05, flash on s06, bars starting to close.
         560 (18.67 s): „Sommer 1789“ landed, readable at 360 px.
         1032-1040: black from 1032, first chase frame at 1040.
         1360: orange flash over the first fire frame.
         1840/1860/1880/1900: four eras, identical framing.
         1920-1930: black; 2010: tagline whole; 2100: title whole, nothing moving;
         2150: call to action and URL readable at 360 px; 2239: black.
         Sound (measured, not heard): integrated -16 to -14 LUFS, true peak ≤ -1 dBTP, the bed of act 1 at
         least 10 dB under act 3, each Laub line 3 dB or more over the bed under it.
```

## Words on screen (all of them)

| When | German | English |
| --- | --- | --- |
| 0.5 s | Karlsberg bei Homburg · heute | Karlsberg near Homburg · today |
| 5.4 s | Hier stand ein Schloss. | A palace stood here. |
| 18.67 s | Sommer 1789 | Summer 1789 |
| 24.1 s | Februar 1793 | February 1793 |
| 45.43 s | 28. Juli 1793 | 28 July 1793 |
| 56.1 s | 1796 | 1796 |
| 64.7 s | Was hat das Feuer nicht gefressen? | What did the fire not devour? |
| 67.4 s | Karlsberg Quest · Ein Action-Rollenspiel mit Zeitreise | Karlsberg Quest · A time-travel action RPG |
| 69.33 s | Kostenlos im Browser spielen · schloss-karlsberg.github.io/karlsberg-quest | Play free in your browser · (same URL) |
| 69.9 s | Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE | Palace reconstruction: floor plans partly after the 2006 site plan, schloss-carlsberg.de · CC BY-SA 2.0 DE |

The question is the game's own central question from its story bible
(`content/bible/00-overview.md`, „Die Frage“).

## Spoken (Quirin Laub, the game's shipped recordings, CC0)

Five lines, all still spoken in the game.

| At | Clip (public/voice) | German | English caption |
| --- | --- | --- | --- |
| 6.60 s | `laub.t.quelle` | Hören Sie das? Nein, natürlich nicht. Das Wasser. Es erinnert sich an etwas. | Do you hear that? No, of course you don't. The water. It remembers something. |
| 14.20 s | `laub.t.1789` | Nicht fort. Nur zweihundert Jahre weiter, je nachdem, wie man rechnet. Sommer 1789. Atmen Sie. | Not gone. Just two hundred years on, depending on how you count. Summer 1789. Breathe. |
| 30.75 s | `laub.k1.dunkel` (its first 3.5 s) | Die Lichter sind aus. Hören Sie das? Jetzt laufen sie. | The lights are out. Do you hear that? Now they run. |
| 50.90 s | `laub.k3.hinauf` | Hinauf. Jetzt, nicht gleich. | Up. Now, not in a moment. |
| 56.60 s | `laub.k4.steinfrass` | Das ist nicht das Feuer. Das ist schlimmer. Das ist, wenn keiner mehr weiß, wo etwas stand. Dann frisst es der Berg. | That is not the fire. That is worse. That is when no one remembers where anything stood. Then the hill devours it. |

`laub.k1.dunkel` belongs to the summer night of chapter „Der Hof“ in the game; here it lies over
the February patrol. Its second sentence answers the horn.

## Music edit

"The Leviathan" (Eldritch Grim, CC0), 90 BPM, 4/4, eight-bar phrases. Three cuts, all on bar
lines, so every bar of the film is a multiple of 80 frames:

| Film | Track | What it is |
| --- | --- | --- |
| 0-13.33 s (bars 0-4) | 0.04-13.38 s | the quiet introduction, raised 3.5 dB |
| 13.33-34.67 s (bars 5-12) | 77.38-98.71 s (its bars 29-36) | the first full phrase with high strings; ducked under Laub; cut to silence 0.4 s before the drop |
| 34.67-64.0 s (bars 13-23) | 141.38-170.71 s (its bars 53-63) | the last eleven bars of the climax |
| 64.0-74.67 s | 170.71-181.4 s | the piece's own final hit and tail, faded over the last 3.4 s |

The two jumps (+7 dB at the slip, +2.5 dB at the drop) are covered by a hit and, at the drop, by
0.4 s without music.
