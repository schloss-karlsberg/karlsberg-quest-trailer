# Credits

Everything in this project and in `export/`, with source and licence. Nothing here was made with a
voice or music generation model, and nothing was sent to an outside service.

## The game

**Karlsberg Quest**, https://schloss-karlsberg.github.io/karlsberg-quest/ (source: the
`schloss-karlsberg/karlsberg-quest` repository). Code and the project's own content: MIT.
All moving pictures and stills are captured from production builds of the game on its highest
graphics tier (`origin/main` 583258fa for the first trailer and the stills; b30037d1, v0.16.1, for
the use-case loops, the D2 still and the second trailer).
What the footage shows carries the game's own credits (its `README.md`, „Lizenzen & Quellen“ in
the game, `public/assets/LICENSES.json`):

| What | Credit | Licence |
| --- | --- | --- |
| Terrain, vegetation height, point cloud | © GeoBasis-DE/LVGL-SL (2026), data processed | dl-de/by-2-0 |
| Historic maps | Geoportal Saarland, © GeoBasis-DE/LVGL-SL (2026), data processed | dl-de/by-2-0 |
| Paths, water, places | © OpenStreetMap contributors | ODbL 1.0 |
| Palace reconstruction of 1789 (a hypothesis) | „Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de“ | CC BY-SA 2.0 DE |
| 3D models and textures | Poly Haven, poly.pizza (Kenney, Quaternius and others); own models | CC0 1.0 |

**The line that must accompany the trailer, both hero loops, their posters and every still that
shows the palace** (`"palace": true` in `export/stills.json`; also in `export/manifest.json`):

> Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE
>
> Palace reconstruction: floor plans partly after the 2006 site plan, schloss-carlsberg.de ·
> [CC BY-SA 2.0 DE](https://creativecommons.org/licenses/by-sa/2.0/de/)

The palace model is CC BY-SA 2.0 DE, not MIT. The trailer carries the line on its end card.

## Voice

Quirin Laub, the talking brass compass: the game's own shipped recordings from `public/voice/`,
synthetic (MOSS-TTS-v1.5, OpenMOSS, Apache-2.0 model; no real person), output **CC0 1.0** per the
game's `LICENSES.json`. Used in trailer v3 (six lines, excerpts cut on the recordings' own pauses):
`laub.t.quelle`, `laub.t.intro.b`, `laub.k1.start`, `laub.k2.jagdmesser.b`, `laub.k3.festsaal_wahl`,
`laub.k4.steinfrass`; in the earlier cuts also `laub.t.1789`, `laub.k1.dunkel`, `laub.k3.hinauf`. Processing: the game's own "brass
ring" filter chain (after `RING_CHAIN.clip` in `src/systems/story/dialogue/voice.ts`) and loudness
matching, in `scripts/prep-audio.sh`.

Not used: the player's voice (a real person's voice, permission limited to the game, not CC0) and
any line of the tour guide.

## Music

| File | Work | Author | Licence | Source |
| --- | --- | --- | --- | --- |
| `assets/audio/music/leviathan-*.wav` | “The Leviathan” (three cuts on bar lines, see `SPEC.md`) | Eldritch Grim | CC0 1.0 | https://opengameart.org/content/the-leviathan (`leviathan_2.mp3`) |
| `assets/audio/music/pursuit-*.wav` | “Determined Pursuit (epic orchestra loop)” (trailer v2: its first six phrases and its last two; trailer v3: phrases 1-3, phrase 3 once more, 3.5 phrases of the full part, and the last two) | Emma_MA | CC0 1.0 | https://opengameart.org/content/determined-pursuit-epic-orchestra-loop (`determined_pursuit_loop.wav`) |

## Sound effects and ambience

Found through the Openverse index, downloaded from Freesound; all **CC0 1.0**. Cut, faded and
loudness-matched in `scripts/prep-audio.sh`.

| File | Use | Original | Author | Licence | Source |
| --- | --- | --- | --- | --- | --- |
| `assets/audio/sfx/amb-forest.wav` | forest air under act 1 | “Ambience: Quiet Windy Forest (Stereo)” | Sheyvan | CC0 1.0 | https://freesound.org/people/Sheyvan/sounds/479430 |
| `assets/audio/sfx/amb-stream.wav`, `assets/audio/sfx/amb-spring-end.wav` | the spring (s05, closing image) | “Water, small stream” | peridactyloptrix | CC0 1.0 | https://freesound.org/people/peridactyloptrix/sounds/197705 |
| `assets/audio/sfx/amb-night-wind.wav` | February night | “Howling Wind” | Kodack | CC0 1.0 | https://freesound.org/people/Kodack/sounds/256862 |
| `assets/audio/sfx/amb-fire.wav` | the fire | “Fire_Burning_03.flac” | Foleyhaven | CC0 1.0 | https://freesound.org/people/Foleyhaven/sounds/624425 |
| `assets/audio/sfx/amb-ruin-wind.wav` | 1796 | “Autumn wind grabbs the trees.wav” | straget | CC0 1.0 | https://freesound.org/people/straget/sounds/403764 |
| `assets/audio/sfx/slip-rise.wav` | rise into the time slip | “Short Flashback Transition” | SoshJam | CC0 1.0 | https://freesound.org/people/SoshJam/sounds/582411 |
| `assets/audio/sfx/hit-slip.wav` | hit on the slip | “Massive Hit 1.wav” | Reg1n0ld | CC0 1.0 | https://freesound.org/people/Reg1n0ld/sounds/500654 |
| `assets/audio/sfx/riser-drop.wav` | rise into the drop | “rise-crash.wav” | soneproject | CC0 1.0 | https://freesound.org/people/soneproject/sounds/334522 |
| `assets/audio/sfx/hit-drop.wav` | hit on the drop | “Low impact.wav” | AudioPapkin | CC0 1.0 | https://freesound.org/people/AudioPapkin/sounds/430978 |
| `assets/audio/sfx/hit-final.wav` | under the music's final hit | “whoosh+boom.wav” | Capashen | CC0 1.0 | https://freesound.org/people/Capashen/sounds/118934 |
| `assets/audio/sfx/hound-growl.wav` | the sniffing hound | “Animal Dog Growl 01.wav” | abhisheky948 | CC0 1.0 | https://freesound.org/people/abhisheky948/sounds/625500 |
| `assets/audio/sfx/steps-snow.wav` | steps in snow | “footsteps snow -20 degrees C.aif” | Snstro | CC0 1.0 | https://freesound.org/people/Snstro/sounds/614052 |
| `assets/audio/sfx/swing-1.wav` | staff swings | “Fast Sword Swing Sound” | qubodup | CC0 1.0 | https://freesound.org/people/qubodup/sounds/60004 |
| `assets/audio/sfx/swing-2.wav` | staff swing | “FX - Swoosh - normal (for swords, sticks, punches, etc)” | bolkmar | CC0 1.0 | https://freesound.org/people/bolkmar/sounds/451127 |
| `assets/audio/sfx/stone-1.wav` | Steinfresser | “Stone Crumble 2” | Kastenfrosch | CC0 1.0 | https://freesound.org/people/Kastenfrosch/sounds/521956 |
| `assets/audio/sfx/stone-2.wav` | Steinfresser | “Stone Crumble” | Kastenfrosch | CC0 1.0 | https://freesound.org/people/Kastenfrosch/sounds/521955 |
| `assets/audio/sfx/braam.wav` | braam under the slip, the last phrase and the title (trailer v2) | “WHOOSH-HIT-BRAAM 2” | vykroft | CC0 1.0 | https://freesound.org/people/vykroft/sounds/428575 |
| `assets/audio/sfx/bass-impact.wav` | the hits on the three cards and the date (trailer v2) | “Bass Impact - Ki_01.mp3” | Kievinay | CC0 1.0 | https://freesound.org/people/Kievinay/sounds/512389 |
| `assets/audio/sfx/sub.wav` | sub drop on the stop and the date (trailer v2) | “Trailer Sub.wav” | Reg1n0ld | CC0 1.0 | https://freesound.org/people/Reg1n0ld/sounds/500659 |
| `assets/audio/sfx/riser-hit.wav` | under the Bannlicht (trailer v2) | “Riser Hit sfx 044.wav” | AudioPapkin | CC0 1.0 | https://freesound.org/people/AudioPapkin/sounds/649826 |
| `assets/audio/sfx/wipe-1.wav` | whoosh (trailer v2) | “wipe1.wav” | Sclolex | CC0 1.0 | https://freesound.org/people/Sclolex/sounds/179780 |
| `assets/audio/sfx/wipe-2.wav` | whoosh (trailer v2) | “wipe2.wav” | Sclolex | CC0 1.0 | https://freesound.org/people/Sclolex/sounds/179779 |
| `assets/audio/sfx/wipe-3.wav` | whoosh (trailer v2) | “wipe3.wav” | Sclolex | CC0 1.0 | https://freesound.org/people/Sclolex/sounds/179778 |

## The game's own sounds

`assets/audio/sfx/game-horn.wav`, `game-hounds.wav`, `game-shift.wav`, `game-collapse.wav`: the
game synthesises its sound at runtime (Web Audio, no files). These were recorded from its audio
output in one real-time session (`scripts/capture/record-audio.mjs`; sources in
`assets/audio/game-src/`): the Pikeur's horn („Anblasen“, one long tone), the baying pack, the
era-shift sweep and a collapse in the fire. MIT, like the game's code.

## Fonts

| File | Family | Author | Licence |
| --- | --- | --- | --- |
| `assets/fonts/im-fell-english*.woff2` | IM Fell English, IM Fell English SC (the game's own typefaces, copied from its `src/ui/fonts/`) | Igino Marini | SIL Open Font License 1.1 (`assets/fonts/OFL-IMFell.txt`) |
| `assets/fonts/Barlow*.ttf` | Barlow, Barlow Condensed | The Barlow Project Authors | SIL Open Font License 1.1 (`assets/fonts/OFL-Barlow.txt`); from https://github.com/google/fonts/tree/main/ofl/barlow |

## Tools

HyperFrames CLI 0.10.27 (rendering; usage telemetry switched off), GSAP 3.15.0 (the HyperFrames
runtime loads it; GreenSock standard licence), FFmpeg (encoding, audio preparation), Playwright
from the game's own checkout (capture, phase 2). The sound effects bundled with HyperFrames
(Pixabay licence) are not used.
