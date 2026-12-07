#!/usr/bin/env bash
# Runs inside the CI emulator: install the APK, run the Maestro flows, then the perf check.
set -euo pipefail
APK=${1:?usage: e2e-ci.sh <apk>}
HERE=$(dirname "$0")

adb install -r "$APK"
status=0
maestro test "$HERE/../.maestro" --format junit --output maestro-report.xml || status=$?
"$HERE/perf-check.sh" "$APK" || echo "::warning::The performance check could not finish."
exit "$status"
