#!/usr/bin/env bash
# Installs the app on the running emulator or connected phone, runs the flows and saves a report, screenshots and logs.
# Usage: run.sh                 regression flows
#        run.sh known-bugs      flows that prove the reported bugs (each one passes while its bug exists)
set -euo pipefail
cd "$(dirname "$0")/.."
target="${1:-.}"
app=com.saucelabs.mydemoapp.android
out=output
logs=main,system,crash,events
bash scripts/prepare.sh "$out"

adb logcat -b "$logs" -c || true
rm -rf "$out/details"
status=0
# --test-output-dir and not --debug-output: that one writes to a hidden .maestro folder, which
# GitHub's upload-artifact skips, so the screenshots would be lost.
maestro test "$target" --format html --output "$out/report.html" --test-output-dir "$out/details" | tee "$out/console.txt" || status=$?

# Maestro clears the device log at the start of every flow, so this is the log of the last flow only.
# The log of each flow is saved by Maestro as device-logcat.txt in details/.
adb logcat -b "$logs" -d > "$out/logcat.txt" || true
# Android's own record of why the app stopped each time (crash, not responding, closed by the test).
adb shell dumpsys activity exit-info "$app" > "$out/exit-info.txt" || true
grep -ra -A15 -E "FATAL EXCEPTION|ANR in $app" "$out/logcat.txt" "$out/details" --include=logcat.txt --include=device-logcat.txt > "$out/crashes.txt" || true
if [ -s "$out/crashes.txt" ]; then
  echo "The app crashed or stopped responding. First lines of mobile-tests/$out/crashes.txt:"
  head -12 "$out/crashes.txt"
else
  echo "No crash was logged."
fi
if [ -n "${GITHUB_ACTIONS:-}" ]; then # show the result of each flow on the run page
  results=$(sed 's/\x1b\[[0-9;]*m//g' "$out/console.txt" | grep -E '^\[(Passed|Failed)\]' | cut -c1-300 | sed 's/%/%25/g' || true)
  echo "::notice title=Mobile flows (${1:-regression})::${results//$'\n'/%0A}"
fi
exit "$status"
