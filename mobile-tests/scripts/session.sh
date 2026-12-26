#!/usr/bin/env bash
# Session 3: runs the demo app without a connection, on a slow one, without permissions, turned and in the background.
# It collects screenshots and logs. It does not judge what they show: read them and write the notes yourself.
# Usage: session.sh            all checks, about 25 minutes
#        session.sh rotate     one check: a name from "checks" below
set -euo pipefail
cd "$(dirname "$0")/.."
app=com.saucelabs.mydemoapp.android
out=output/session
checks="airplane-browse airplane-order airplane-web-page slow-web-page slow-leave-page refuse-location refuse-camera rotate
  background killed seventh-product remove-item empty-card-number"
[ $# -eq 0 ] || checks="$*"
background_seconds="${BACKGROUND_SECONDS:-120}"

rm -rf "$out"
bash scripts/prepare.sh "$out"

normal_network() {
  adb shell cmd connectivity airplane-mode disable >/dev/null || true
  adb shell svc wifi enable || true
  if is_emulator; then adb emu network speed full >/dev/null || true; adb emu network delay none >/dev/null || true; fi
}
is_emulator() { [[ "$(adb get-serialno)" == emulator-* ]]; }
trap 'normal_network; adb shell settings put system user_rotation 0 || true' EXIT

# Prints the seconds that the device needs to load a small page, or nothing if that can't be measured.
load_time() {
  local answer
  answer=$(adb shell 'curl -s -o /dev/null -m 90 -w "%{http_code} %{time_total}" https://example.com' 2>/dev/null </dev/null | tr -d '\r' || true)
  [[ "$answer" =~ ^200\ ([0-9.]+)$ ]] && echo "${BASH_REMATCH[1]}" || true
}

# Slows an emulator down to a 2G connection. Fails, with the reason in $why, if the network did not get slow.
slow_network() {
  is_emulator || { why="only an emulator can be slowed down from here. On a phone, use proxy throttling"; return 1; }
  local normal slow
  normal=$(load_time)
  adb shell svc wifi disable # the emulator's speed setting is for mobile data
  adb emu network speed gsm >/dev/null
  adb emu network delay 1500 >/dev/null
  sleep 10
  slow=$(load_time)
  echo "Loading https://example.com: ${normal:-not measured} s normally, ${slow:-not measured} s slowed down" | tee -a "$out/environment.txt"
  if [ -n "$normal" ] && [ -n "$slow" ] && awk "BEGIN { exit !($slow < 3 * $normal || $slow < 2) }"; then
    why="the network did not get slow (${normal} s, then ${slow} s)"; return 1
  fi
}

# Adds the device log so far to the log of this check. Needed around each flow, because Maestro clears it at the start.
save_log() {
  adb logcat -b main,system,crash -d >>"$out/$check.logcat.txt" || true
  adb logcat -b main,system,crash -c || true
}

# Runs one flow. If it fails, $why holds Maestro's reason.
flow() {
  local log="$out/$1.log"
  save_log
  if maestro test "session/$1.yaml" --format html --output "$out/$1.html" --test-output-dir "$out/details/$1" >"$log" 2>&1 </dev/null; then return 0; fi
  why=$(sed 's/\x1b\[[0-9;]*m//g' "$log" | sed -nE 's/^\[Failed\] .* \([0-9hms ]+\) \((.*[^)])\)?$/\1/p' | head -1)
  why="${why:-see $1.log}"
  return 1
}

screen() { adb shell dumpsys activity activities </dev/null | grep -m1 -oE 'topResumedActivity=ActivityRecord\{[0-9a-f]+' || true; }

# What tapping the app's icon does
open_again() {
  adb shell am start -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -f 0x10200000 \
    -p "$app" -n "$app/.view.activities.SplashActivity" >/dev/null
  sleep 5
  [ "$(screen)" = "$1" ] || echo "Note: the app did not come back on the screen that was left." | tee -a "$out/environment.txt"
}

background() {
  flow background-before || return 2
  local before; before=$(screen)
  adb shell input keyevent KEYCODE_HOME
  sleep "$background_seconds"
  open_again "$before"
  flow background-after
}

killed() {
  flow background-before || return 2
  local before; before=$(screen)
  adb shell input keyevent KEYCODE_HOME
  for _ in 1 2 3 4 5 6; do
    sleep 5
    adb shell am kill "$app" # what Android does itself when it needs memory
    sleep 1
    if [ -z "$(adb shell pidof "$app" || true)" ]; then
      open_again "$before"
      flow killed-after
      return
    fi
  done
  why="Android did not close the app"; return 2
}

run_check() {
  case "$1" in
    slow-*) slow_network || return 2; flow "$1" ;;
    background | killed) "$1" ;;
    *) flow "$1" ;;
  esac
}

title() {
  case "$1" in
    airplane-browse) echo "Airplane mode: open a product, restart the app" ;;
    airplane-order) echo "Airplane mode: place an order" ;;
    airplane-web-page) echo "Airplane mode: open a web page, then reconnect" ;;
    slow-web-page) echo "Slow network (2G): open a web page" ;;
    slow-leave-page) echo "Slow network: leave a loading page, then lose the connection" ;;
    refuse-location) echo "Refuse the location permission twice" ;;
    refuse-camera) echo "Refuse the camera permission" ;;
    rotate) echo "Turn the phone on the product list and in checkout" ;;
    background) echo "Two minutes in the background during checkout" ;;
    killed) echo "Android closes the app in the background" ;;
    seventh-product) echo "Open the seventh product" ;;
    remove-item) echo "Remove the only item from the cart" ;;
    empty-card-number) echo "Leave only the card number empty" ;;
    *) echo "Unknown check: $1" >&2; exit 1 ;;
  esac
}

for check in $checks; do title "$check" >/dev/null; done
printf '| Check | Result | Reason |\n| --- | --- | --- |\n' >"$out/results.md"
lines=""
for check in $checks; do
  echo "--- $(title "$check")"
  adb logcat -b main,system,crash -c || true
  why=""; code=0
  run_check "$check" || code=$?
  save_log
  normal_network
  crash=$(grep -a -A3 "FATAL EXCEPTION" "$out/$check.logcat.txt" | grep -a -A1 "Process: $app," | sed -n '2s/.*AndroidRuntime: //p' || true)
  if [ -n "$crash" ]; then result="App crashed"; why="$crash"
  elif [ "$code" -eq 0 ]; then result="Finished"; why="look at the screenshots"
  elif [ "$code" -eq 2 ]; then result="Not tested"
  else result="Stopped at a check"; fi
  echo "$result: $why"
  echo "| $(title "$check") | $result | ${why//|//} |" >>"$out/results.md"
  lines+="$result: $(title "$check") ($why)"$'\n'
  sleep 5 # let the network come back
done

echo; cat "$out/results.md"
if [ -n "${GITHUB_ACTIONS:-}" ]; then
  { echo "### Mobile session"; echo; cat "$out/results.md"; echo; echo '```'; cat "$out/environment.txt"; echo '```'; } >>"$GITHUB_STEP_SUMMARY"
  lines=${lines//'%'/%25}
  echo "::notice title=Mobile session::${lines//$'\n'/%0A}"
fi
