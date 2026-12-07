#!/usr/bin/env bash
# Low-end Android performance check, run on the CI emulator after the Maestro flows.
# Reports cold start, frame jank while switching tabs, memory and APK size, and warns
# (never fails) when a budget is missed: emulator numbers are for trends, not absolutes.
set -euo pipefail

PKG=com.fitnessapp.mobile
APK=${1:?usage: perf-check.sh <apk>}
FLOWS_DIR=$(dirname "$0")/../.maestro/subflows
OUT=${GITHUB_STEP_SUMMARY:-/dev/null}
COLD_START_BUDGET_MS=4000
JANK_BUDGET_PCT=25
PSS_BUDGET_MB=350
RUNS=5

activity=$(adb shell cmd package resolve-activity --brief "$PKG" | tail -n 1 | tr -d '\r')

# Cold start: median of a few runs, app killed before each.
starts=()
for _ in $(seq "$RUNS"); do
  adb shell am force-stop "$PKG"
  sleep 2
  ms=$(adb shell am start -W -n "$activity" | awk -F': ' '/TotalTime/ {print $2}' | tr -d '\r')
  starts+=("$ms")
  sleep 4
done
cold_ms=$(printf '%s\n' "${starts[@]}" | sort -n | sed -n "$(((RUNS + 1) / 2))p")

# Jank while switching and scrolling tabs.
adb shell dumpsys gfxinfo "$PKG" reset > /dev/null
maestro test "$FLOWS_DIR/perf-tabs.yaml" > /dev/null
gfx=$(adb shell dumpsys gfxinfo "$PKG")
frames=$(awk -F': ' '/Total frames rendered/ {print $2; exit}' <<< "$gfx" | tr -d '\r')
jank_pct=$(awk '/Janky frames:/ {gsub(/[()%]/, "", $4); print $4; exit}' <<< "$gfx" | tr -d '\r')
p90=$(awk '/90th percentile/ {print $3; exit}' <<< "$gfx" | tr -d '\r')

pss_kb=$(adb shell dumpsys meminfo "$PKG" | awk '/TOTAL PSS:/ {print $3; exit} /^ *TOTAL / {print $2; exit}' | tr -d '\r')
pss_mb=$((pss_kb / 1024))
apk_mb=$(du -m "$APK" | cut -f1)

status() { # value budget
  awk -v v="$1" -v b="$2" 'BEGIN { print (v + 0 <= b + 0) ? "✅" : "⚠️ over budget" }'
}

{
  echo "## Low-end Android performance check"
  echo
  echo "Emulator: $(adb shell getprop ro.build.version.release | tr -d '\r') (API $(adb shell getprop ro.build.version.sdk | tr -d '\r')), 2 cores, 2 GB RAM, software GPU."
  echo
  echo "| Measure | Result | Budget | |"
  echo "| --- | --- | --- | --- |"
  echo "| Cold start (median of $RUNS) | ${cold_ms} ms (${starts[*]}) | ${COLD_START_BUDGET_MS} ms | $(status "$cold_ms" "$COLD_START_BUDGET_MS") |"
  echo "| Janky frames, tab tour | ${jank_pct}% of ${frames} (p90 ${p90}) | ${JANK_BUDGET_PCT}% | $(status "$jank_pct" "$JANK_BUDGET_PCT") |"
  echo "| Memory (total PSS) | ${pss_mb} MB | ${PSS_BUDGET_MB} MB | $(status "$pss_mb" "$PSS_BUDGET_MB") |"
  echo "| APK size (x86_64) | ${apk_mb} MB | | |"
} | tee -a "$OUT"

for pair in "$cold_ms:$COLD_START_BUDGET_MS:cold start" "$jank_pct:$JANK_BUDGET_PCT:jank" "$pss_mb:$PSS_BUDGET_MB:memory"; do
  IFS=: read -r value budget name <<< "$pair"
  if awk -v v="$value" -v b="$budget" 'BEGIN { exit !(v + 0 > b + 0) }'; then
    echo "::warning::Performance: $name is $value, over the budget of $budget."
  fi
done
