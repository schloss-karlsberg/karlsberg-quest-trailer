#!/bin/bash
# PHASE 1 ONLY. Writes a placeholder clip for every shot in shots.json to assets/footage/<id>.mp4:
# an era-tinted card (or a blurred low-res playtest screenshot as a stand-in) with a moving bar,
# exactly as long as the shot. The labels are drawn by compositions/platzhalter.html.
# Phase 2 overwrites these files with real footage (scripts/capture/assemble.mjs).
#   STANDIN_DIR=<dir with night26/ and train35/> scripts/make-placeholders.sh
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets/footage
STANDIN_DIR="${STANDIN_DIR:-}"
node -e '
const d=JSON.parse(require("fs").readFileSync("shots.json","utf8"));
for(const s of d.shots) console.log([s.id,s.frames,s.era.split(/[ ,→]/)[0],s.standin||"-"].join("\t"));
' | while IFS=$'\t' read -r id frames era standin; do
  case "$era" in
    today) tint=0x5c4a22 ;; 1789) tint=0x6f7a44 ;; 1793-02) tint=0x1c2742 ;;
    1793-07) tint=0x5a2010 ;; 1796) tint=0x55524c ;; *) tint=0x333333 ;;
  esac
  dur=$(node -e "console.log(($frames/30).toFixed(4))")
  bar="drawbox=x='-200+(iw+200)*t/$dur':y=ih-24:w=200:h=8:color=white@0.5:t=fill"
  src=""
  if [ "$standin" != "-" ] && [ -n "$STANDIN_DIR" ]; then
    f="$STANDIN_DIR/${standin/night26/shots-night26}"; f="${f/train35/shots-train35}"
    [ -f "$f" ] && src="$f"
  fi
  if [ -n "$src" ]; then
    ffmpeg -nostdin -v error -y -loop 1 -framerate 30 -t "$dur" -i "$src" -f lavfi -t "$dur" -i "color=c=$tint:s=1920x1080:r=30" \
      -filter_complex "[0:v]scale=2112:1188:force_original_aspect_ratio=increase,crop=2112:1188,boxblur=6:2,eq=brightness=-0.12:saturation=0.8,crop=w=1920:h=1080:x='96-90*t/$dur':y=54[a];[1:v][a]blend=all_mode=normal:all_opacity=0.82,noise=alls=5:allf=t,$bar,format=yuv420p[v]" \
      -map "[v]" -frames:v "$frames" -r 30 -c:v libx264 -preset veryfast -crf 30 -g 15 -an "assets/footage/$id.mp4"
  else
    ffmpeg -nostdin -v error -y -f lavfi -t "$dur" -i "color=c=$tint:s=1920x1080:r=30" \
      -vf "noise=alls=6:allf=t,vignette=PI/4,$bar,format=yuv420p" \
      -frames:v "$frames" -r 30 -c:v libx264 -preset veryfast -crf 30 -g 15 -an "assets/footage/$id.mp4"
  fi
  echo "$id $frames $(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 assets/footage/$id.mp4)"
done
