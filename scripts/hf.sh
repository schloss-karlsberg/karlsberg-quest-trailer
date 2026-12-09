#!/bin/bash
# Runs the pinned HyperFrames CLI with usage telemetry off.
# Nothing about this project is sent to outside services.
# Set HYPERFRAMES_LAUNCHER to the path of a local HyperFrames launcher script to use that instead.
export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1
if [ -n "$HYPERFRAMES_LAUNCHER" ] && [ -f "$HYPERFRAMES_LAUNCHER" ]; then exec node "$HYPERFRAMES_LAUNCHER" "$@"; fi
exec npx --yes hyperframes@0.10.27 "$@"
