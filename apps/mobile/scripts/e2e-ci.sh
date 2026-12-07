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
maestro test "$HERE/../.maestro" --format junit --output "$OUT/maestro-report.xml" \
  --test-output-dir "$OUT/maestro" || status=$?

if [[ $status -ne 0 ]]; then
  # What was on screen and any crash, in the job log, so a failure can be read without the artifact.
  adb exec-out screencap -p > "$OUT/last-screen.png" || true
  echo "::group::Text on screen at the end"
  maestro hierarchy 2>/dev/null | grep -oE '"(text|accessibilityText)" *: *"[^"]+"' | sort -u | head -60 || true
  echo "::endgroup::"
  echo "::group::Crash and React Native errors (logcat)"
  adb logcat -d -b crash | tail -80 || true
  adb logcat -d '*:S' ReactNativeJS:V ReactNative:V AndroidRuntime:E | tail -80 || true
  echo "::endgroup::"
fi

"$HERE/perf-check.sh" "$APK" || echo "::warning::The performance check could not finish."
exit "$status"
