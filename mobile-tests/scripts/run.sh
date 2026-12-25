#!/usr/bin/env bash
# Installs the app on the running emulator or connected phone, runs the flows and saves a report and the device log.
# Usage: run.sh                 regression flows
#        run.sh known-bugs      flows that reproduce the reported bugs (expected to fail)
set -euo pipefail
cd "$(dirname "$0")/.."
target="${1:-.}"
out=output
mkdir -p "$out"

adb get-state >/dev/null || { echo "No device found. Start an emulator first: see mobile-tests/README.md"; exit 1; }
[ -f app.apk ] || bash scripts/get-app.sh

adb install -r app.apk
# Show the on-screen keyboard on emulators too. Without it, "hideKeyboard" would press Back and leave the screen.
adb shell settings put secure show_ime_with_hard_keyboard 1
{
  echo "Device:  $(adb shell getprop ro.product.model | tr -d '\r')"
  echo "Android: $(adb shell getprop ro.build.version.release | tr -d '\r') (API $(adb shell getprop ro.build.version.sdk | tr -d '\r'))"
  echo "App:     $(adb shell dumpsys package com.saucelabs.mydemoapp.android | grep -m1 versionName | tr -d ' \r')"
  echo "Maestro: $(maestro --version | tail -1)"
} | tee "$out/environment.txt"

adb logcat -c
status=0
maestro test "$target" --format html --output "$out/report.html" --debug-output "$out/debug" || status=$?
adb logcat -d > "$out/logcat.txt"
grep -A12 "FATAL EXCEPTION" "$out/logcat.txt" > "$out/crashes.txt" || true
[ -s "$out/crashes.txt" ] && echo "Crashes were logged: see mobile-tests/$out/crashes.txt"
exit "$status"
