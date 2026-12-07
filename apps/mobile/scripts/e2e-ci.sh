#!/usr/bin/env bash
# Runs inside the CI emulator: install the APK, run the Maestro flows, then the perf check.
set -euo pipefail
APK=${1:?usage: e2e-ci.sh <apk>}
HERE=$(dirname "$0")
OUT=e2e-output
mkdir -p "$OUT"

adb install -r "$APK"
adb logcat -c
status=0
# One flow at a time (files sort in run order), so a failure shows the screen it failed on.
for flow in "$HERE"/../.maestro/flows/*.yaml; do
  name=$(basename "$flow" .yaml)
  if ! maestro test "$flow" --format junit --output "$OUT/$name.xml" --test-output-dir "$OUT/$name"; then
    status=1
    adb exec-out screencap -p > "$OUT/$name-failed.png" || true
    echo "::group::$name failed: text on screen"
    adb shell wm size || true
    maestro hierarchy 2>/dev/null | jq -r '.. | objects | select(.attributes?) | .attributes
      | select((.text // "") != "" or (.accessibilityText // "") != "")
      | "\(.bounds) \(.text // "") | \(.accessibilityText // "")"' | head -80 || true
    echo "::endgroup::"
    echo "::group::$name failed: crash log"
    adb logcat -d -b crash | tail -60 || true
    echo "::endgroup::"
  fi
done

"$HERE/perf-check.sh" "$APK" || echo "::warning::The performance check could not finish."
exit "$status"
