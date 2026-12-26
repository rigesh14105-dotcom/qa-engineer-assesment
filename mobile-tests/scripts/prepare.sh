#!/usr/bin/env bash
# Installs the app on the running emulator or connected phone and notes the versions. Usage: prepare.sh OUTPUT_FOLDER
set -euo pipefail
cd "$(dirname "$0")/.."
app=com.saucelabs.mydemoapp.android
out="$1"
mkdir -p "$out"

adb get-state >/dev/null || { echo "No device found. Start an emulator first: see mobile-tests/README.md"; exit 1; }
[ -f app.apk ] || bash scripts/get-app.sh

adb install -r app.apk
# Show the on-screen keyboard on emulators too. Without it, "hideKeyboard" would press Back and leave the screen.
adb shell settings put secure show_ime_with_hard_keyboard 1
# A slow CI emulator can show "Pixel Launcher isn't responding" on top of the app, which blocks every flow.
# Turn such system dialogs off (Android then closes the frozen program itself), and close one that is already open.
if [[ "$(adb get-serialno)" == emulator-* ]]; then
  adb shell settings put global hide_error_dialogs 1
  adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null
fi
{
  echo "Device:  $(adb shell getprop ro.product.model | tr -d '\r')"
  echo "Android: $(adb shell getprop ro.build.version.release | tr -d '\r') (API $(adb shell getprop ro.build.version.sdk | tr -d '\r'))"
  echo "App:     $(adb shell dumpsys package "$app" | grep -m1 versionName | tr -d ' \r')"
  echo "Maestro: $(maestro --version | tail -1)"
} | tee "$out/environment.txt"
adb logcat -G 16M || true # a bigger buffer, so that early crashes are not pushed out
