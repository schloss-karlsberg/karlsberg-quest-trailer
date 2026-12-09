#!/bin/bash
# Re-downloads the raw audio that scripts/prep-audio.sh cuts (all CC0; see CREDITS.md).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p tmp/sfx/raw tmp/music
UA="generic-client/1.0"
curl -sSfL -A "$UA" -o tmp/music/leviathan_2.mp3 "https://opengameart.org/sites/default/files/leviathan_2.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/forest-wind.mp3 "https://cdn.freesound.org/previews/479/479430_3248005-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/stream.mp3 "https://cdn.freesound.org/previews/197/197705_2737063-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/howling-wind.mp3 "https://cdn.freesound.org/previews/256/256862_2276808-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/fire-burning.mp3 "https://cdn.freesound.org/previews/624/624425_13582756-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/autumn-wind.mp3 "https://cdn.freesound.org/previews/403/403764_7707368-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/flashback.mp3 "https://cdn.freesound.org/previews/582/582411_6312896-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/massive-hit.mp3 "https://cdn.freesound.org/previews/500/500654_10846245-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/rise-crash.mp3 "https://cdn.freesound.org/previews/334/334522_2127539-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/low-impact.mp3 "https://cdn.freesound.org/previews/430/430978_8698658-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/whoosh-boom.mp3 "https://cdn.freesound.org/previews/118/118934_643327-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/dog-growl.mp3 "https://cdn.freesound.org/previews/625/625500_13366994-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/steps-snow.mp3 "https://cdn.freesound.org/previews/614/614052_1687243-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/sword-swing.mp3 "https://cdn.freesound.org/previews/60/60004_71257-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/swoosh.mp3 "https://cdn.freesound.org/previews/451/451127_2927958-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/stone-crumble-2.mp3 "https://cdn.freesound.org/previews/521/521956_311243-hq.mp3"
curl -sSfL -A "$UA" -o tmp/sfx/raw/stone-crumble-1.mp3 "https://cdn.freesound.org/previews/521/521955_311243-hq.mp3"
