#!/bin/bash
# Runs the HyperFrames CLI through the skill launcher with usage telemetry off.
# Nothing about this project is sent to outside services.
export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1
LAUNCHER="${HYPERFRAMES_LAUNCHER:-$HOME/.claude/skills/hyperframes/scripts/plugin-cli.mjs}"
if [ -f "$LAUNCHER" ]; then exec node "$LAUNCHER" "$@"; fi
exec npx --yes hyperframes@0.10.27 "$@"
