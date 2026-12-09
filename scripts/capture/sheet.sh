#!/bin/bash
# Contact sheet of captured takes: scripts/capture/sheet.sh <frames-dir> <out.jpg> [cols] [which: last|first|mid] [ids...]
set -euo pipefail
dir="$1"; out="$2"; cols="${3:-5}"; which="${4:-last}"; shift 4 || true
ids=("$@"); [ ${#ids[@]} -eq 0 ] && ids=($(ls "$dir"))
inputs=(); n=0
for id in "${ids[@]}"; do
  files=($(ls "$dir/$id" 2>/dev/null | grep -E '^[0-9]{5}\.(jpg|png)$' || true)); [ ${#files[@]} -eq 0 ] && continue
  case "$which" in first) f="${files[0]}";; mid) f="${files[$(( ${#files[@]} / 2 ))]}";; *) f="${files[$(( ${#files[@]} - 1 ))]}";; esac
  inputs+=(-i "$dir/$id/$f"); n=$((n+1))
done
rows=$(( (n + cols - 1) / cols ))
filter=""; for i in $(seq 0 $((n-1))); do filter+="[$i:v]scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2[v$i];"; done
for i in $(seq 0 $((n-1))); do filter+="[v$i]"; done
filter+="xstack=inputs=$n:layout="
for i in $(seq 0 $((n-1))); do filter+="$(( (i % cols) * 480 ))_$(( (i / cols) * 270 ))"; [ $i -lt $((n-1)) ] && filter+="|"; done
filter+=":fill=black"
ffmpeg -nostdin -v error -y "${inputs[@]}" -filter_complex "$filter" -q:v 3 "$out"
echo "$n tiles ($cols x $rows): ${ids[*]}"
