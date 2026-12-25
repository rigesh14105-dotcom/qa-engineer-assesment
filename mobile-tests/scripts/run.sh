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
mkdir -p "$out"

adb get-state >/dev/null || { echo "No device found. Start an emulator first: see mobile-tests/README.md"; exit 1; }
[ -f app.apk ] || bash scripts/get-app.sh

adb install -r app.apk
# Show the on-screen keyboard on emulators too. Without it, "hideKeyboard" would press Back and leave the screen.
adb shell settings put secure show_ime_with_hard_keyboard 1
{
  echo "Device:  $(adb shell getprop ro.product.model | tr -d '\r')"
  echo "Android: $(adb shell getprop ro.build.version.release | tr -d '\r') (API $(adb shell getprop ro.build.version.sdk | tr -d '\r'))"
  echo "App:     $(adb shell dumpsys package "$app" | grep -m1 versionName | tr -d ' \r')"
  echo "Maestro: $(maestro --version | tail -1)"
} | tee "$out/environment.txt"

adb logcat -G 16M || true # a bigger buffer, so that early crashes are not pushed out
adb logcat -b "$logs" -c || true
status=0
# --test-output-dir and not --debug-output: that one writes to a hidden .maestro folder, which
# GitHub's upload-artifact skips, so the screenshots would be lost.
maestro test "$target" --format html --output "$out/report.html" --test-output-dir "$out/details" || status=$?

adb logcat -b "$logs" -d > "$out/logcat.txt" || true
# Android's own record of why the app stopped each time (crash, not responding, closed by the test).
adb shell dumpsys activity exit-info "$app" > "$out/exit-info.txt" || true
grep -a -A15 -E "FATAL EXCEPTION|ANR in $app" "$out/logcat.txt" > "$out/crashes.txt" || true
if [ -s "$out/crashes.txt" ]; then
  echo "The app crashed or stopped responding. First lines of mobile-tests/$out/crashes.txt:"
  head -12 "$out/crashes.txt"
else
  echo "No crash was logged."
fi
exit "$status"
