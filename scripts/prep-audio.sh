#!/bin/bash
# Builds assets/audio/* from the raw downloads in tmp/ (see scripts/fetch-sources.sh and CREDITS.md).
# Deterministic: same inputs, same outputs. Needs ffmpeg.
set -euo pipefail
cd "$(dirname "$0")/.."

RAW_SFX=tmp/sfx/raw
RAW_MUSIC=tmp/music
VOICE_SRC="${KQ_REF:-../kq-intro-ref}/public/voice"
OUT=assets/audio
mkdir -p "$OUT/music" "$OUT/sfx" "$OUT/voice"

ff() { ffmpeg -v error -y "$@"; }

# --- Music -----------------------------------------------------------------------------------
# "The Leviathan" (Eldritch Grim, CC0). 90 BPM, one bar = 2.6667 s = 80 frames at 30 fps.
# The file's bar grid starts 0.042 s in; the three cuts below start on bar lines, so every
# bar of the film falls on a multiple of 80 frames. 48 kHz stereo WAV, level untouched.
M="$RAW_MUSIC/leviathan_2.mp3"
ff -ss 0.042   -t 13.60 -i "$M" -ar 48000 -ac 2 "$OUT/music/leviathan-a-intro.wav"    # bars 0-4 (+0.27 s tail for the crossfade)
ff -ss 77.375  -t 21.60 -i "$M" -ar 48000 -ac 2 "$OUT/music/leviathan-b-rise.wav"     # bars 29-36
ff -ss 141.375 -t 41.00 -i "$M" -ar 48000 -ac 2 "$OUT/music/leviathan-c-climax.wav"   # bars 53-63, the hit, the tail

# --- Voice: Quirin Laub (synthetic, CC0), the game's own recordings -----------------------------
# The clips on disk are dry; the game adds Laub's "brass ring" at runtime (he speaks from a brass
# compass). This is the same chain, after RING_CHAIN.clip in the game's
# src/systems/story/dialogue/voice.ts: high-pass 110 Hz, dry + a 1.6 ms comb around 1250 Hz +
# a 23 ms slap, +2 dB at 2.5 kHz. Then loudness matched to -16 LUFS. Nothing is re-synthesised.
RING="highpass=f=110,asplit=3[d][c][s];[c]bandpass=f=1250:width_type=q:w=1.6,aecho=1:1:1.6:0.62,volume=0.5[c1];[s]lowpass=f=3000,adelay=23:all=1,volume=0.18[s1];[d][c1][s1]amix=inputs=3:normalize=0,equalizer=f=2500:t=q:w=1:g=2"
voice() { # id out [start dur]
  local f
  f=$(ls "$VOICE_SRC/$1".*.m4a | head -1)
  if [ -n "${3:-}" ]; then
    ff -ss "$3" -t "$4" -i "$f" -filter_complex "[0:a]afade=t=in:d=0.03,afade=t=out:st=$(echo "$4 - 0.06" | bc):d=0.06,$RING,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000[o]" -map "[o]" -ac 1 "$OUT/voice/$2.wav"
  else
    ff -i "$f" -filter_complex "[0:a]$RING,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000[o]" -map "[o]" -ac 1 "$OUT/voice/$2.wav"
  fi
}
voice laub.t.quelle      laub-quelle
voice laub.t.1789        laub-1789
voice laub.k1.dunkel     laub-dunkel 0 3.56   # "Die Lichter sind aus. Hören Sie das? Jetzt laufen sie." (the line goes on)
voice laub.k3.hinauf     laub-hinauf
voice laub.k4.steinfrass laub-steinfrass

# --- Sound effects and ambience (all CC0, see CREDITS.md) --------------------------------------
# sfx <raw> <out> <start> <dur> <filters>
sfx() { ff -ss "$3" -t "$4" -i "$RAW_SFX/$1" -af "$5,aresample=48000" -ac 2 "$OUT/sfx/$2"; }
norm() { echo "loudnorm=I=$1:TP=-2:LRA=11"; }

sfx forest-wind.mp3      amb-forest.wav      20   14.5 "$(norm -30),afade=t=in:d=0.6,afade=t=out:st=13.7:d=0.8"
sfx stream.mp3           amb-stream.wav      2    13.0 "$(norm -30),afade=t=in:d=1.2,afade=t=out:st=11.5:d=1.5"
sfx howling-wind.mp3     amb-night-wind.wav  1    11.5 "$(norm -30),afade=t=in:d=0.4,afade=t=out:st=10.6:d=0.9"
sfx fire-burning.mp3     amb-fire.wav        18   11.5 "$(norm -26),afade=t=in:d=0.15,afade=t=out:st=10.9:d=0.6"
sfx autumn-wind.mp3      amb-ruin-wind.wav   60   9.0  "$(norm -30),afade=t=in:d=0.3,afade=t=out:st=8.5:d=0.5"
sfx stream.mp3           amb-spring-end.wav  16   11.0 "$(norm -28),afade=t=in:d=1.5,afade=t=out:st=8.5:d=2.5"

sfx flashback.mp3        slip-rise.wav       0    3.3  "$(norm -20)"                      # peak 1.70 s in
sfx massive-hit.mp3      hit-slip.wav        0    5.0  "$(norm -18),afade=t=out:st=3:d=2"  # peak 0.10 s in
sfx rise-crash.mp3       riser-drop.wav      0    4.6  "$(norm -22),afade=t=out:st=4.0:d=0.6" # crash 3.95 s in
sfx low-impact.mp3       hit-drop.wav        0    4.5  "$(norm -18),afade=t=out:st=3:d=1.5" # peak 0.85 s in
sfx whoosh-boom.mp3      hit-final.wav       0    4.0  "$(norm -20)"                      # peak 0.95 s in
sfx dog-growl.mp3        hound-growl.wav     0    2.3  "$(norm -22)"
sfx steps-snow.mp3       steps-snow.wav      1.5  5.0  "$(norm -28),afade=t=in:d=0.2,afade=t=out:st=4.3:d=0.7"
sfx sword-swing.mp3      swing-1.wav         0    0.38 "$(norm -22)"
sfx swoosh.mp3           swing-2.wav         0    1.2  "$(norm -22)"
sfx stone-crumble-2.mp3  stone-1.wav         0    3.0  "$(norm -20)"                      # peak 2.0 s in
sfx stone-crumble-1.mp3  stone-2.wav         0    3.0  "$(norm -22)"

# --- The game's own synthesised sounds, recorded in real time from its audio output ------------
# (scripts/capture/record-audio.mjs; the game ships no sound files). MIT, like the game's code.
GAME=assets/audio/game-src
game() { ff -ss "$3" -t "$4" -i "$GAME/$1" -af "$5,aresample=48000" -ac 2 "$OUT/sfx/$2"; }
game horn-search.webm  game-horn.wav    0.75 2.9  "$(norm -18),afade=t=in:d=0.05,afade=t=out:st=2.5:d=0.4"
game hounds-chase.webm game-hounds.wav  0    4.8  "$(norm -22),afade=t=in:d=0.1,afade=t=out:st=4.0:d=0.8"
game shift.webm        game-shift.wav   1.2  3.6  "$(norm -22),afade=t=in:d=0.3,afade=t=out:st=3.0:d=0.6"
game amb-fire.webm     game-collapse.wav 4.7 2.2  "$(norm -20),afade=t=in:d=0.05,afade=t=out:st=1.6:d=0.6"

# --- Trailer v2 --------------------------------------------------------------------------------------
# "Determined Pursuit" (Emma_MA, CC0), 160 BPM: bars of 1.5 s, phrases of 6 s from 0.0.
DP="$RAW_MUSIC/determined_pursuit_loop.wav"
ff -ss 0  -t 36.05 -i "$DP" -ar 48000 -ac 2 "$OUT/music/pursuit-a.wav"    # phrases 1-6: three at the low level, three full
ff -ss 96 -t 12.0  -i "$DP" -ar 48000 -ac 2 "$OUT/music/pursuit-b.wav"    # the loop's last two phrases, to its end
voice laub.t.quelle      laub-wasser 3.20 2.94        # "Das Wasser. Es erinnert sich an etwas."
voice laub.t.1789        laub-sommer 3.98 3.16        # "Sommer 1789. Atmen Sie."
voice laub.k4.steinfrass laub-nicht-feuer 0 2.58      # "Das ist nicht das Feuer. Das ist schlimmer."
sfx braam-hit.mp3      braam.wav        0  6.0 "$(norm -18),afade=t=out:st=4.5:d=1.5"   # peak 0.95 s in
sfx bass-impact.mp3    bass-impact.wav  0  3.5 "$(norm -17),afade=t=out:st=2.5:d=1.0"   # peak 0.10 s in
sfx trailer-sub.mp3    sub.wav          0  4.0 "$(norm -20),afade=t=out:st=2.5:d=1.5"
sfx riser-hit-044.mp3  riser-hit.wav    0  4.0 "$(norm -20)"                            # peak 0.60 s in
sfx wipe1.mp3          wipe-1.wav       0  1.4 "$(norm -22)"
sfx wipe2.mp3          wipe-2.wav       0  1.0 "$(norm -22)"
sfx wipe3.mp3          wipe-3.wav       0  1.6 "$(norm -22)"

# --- Trailer v3 ---
# The drive, edited on phrase lines (6 s): the three quiet phrases, the third once more (under the
# "one night" card), then the full part to the stop: 0-18 + 12-18 + 18-39.05 = 45.05 s.
ff -i "$DP" -filter_complex "[0:a]atrim=0:18,asetpts=N/SR/TB[a];[0:a]atrim=12:18,asetpts=N/SR/TB[b];[0:a]atrim=18:39.05,asetpts=N/SR/TB[c];[a][b][c]concat=n=3:v=0:a=1,aresample=48000[o]" -map "[o]" -ac 2 "$OUT/music/pursuit-v3.wav"
voice laub.t.intro.b        laub-geometer-a 0 1.74       # "Laub, Quirin, königlich bayerischer Geometer,"
voice laub.t.intro.b        laub-geometer-b 4.20 2.70    # "Seit November 1840 verwaltungstechnisch verschollen."
voice laub.k1.start         laub-hof 0.98 6.38           # "Der Hof auf seiner Höhe. Genießen Sie die Aussicht, sie ist bezahlt. Nicht vom Herzog, aber bezahlt."
voice laub.k2.jagdmesser.b  laub-hunde                   # "Von seinen tausend Hunden hat er keinen mitgenommen."
voice laub.k3.festsaal_wahl laub-eins 0 1.74             # "Eins. Nur eins."

ls -la "$OUT/music" "$OUT/voice" "$OUT/sfx" | awk '{print $5, $9}'
