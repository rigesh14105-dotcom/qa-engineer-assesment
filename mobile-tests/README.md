# Mobile tests (Maestro)

| | |
| --- | --- |
| App | Sauce Labs My Demo App for Android, **2.3.0** (`com.saucelabs.mydemoapp.android`) |
| Device | Pixel 7 emulator, **Android 14 (API 34)**, Google APIs, x86_64 (arm64 on Apple Silicon) |
| Tool | Maestro. The version used is written to `output/environment.txt` on every run |

## One-time setup

1. Install [Android Studio](https://developer.android.com/studio). It includes the emulator and `adb`.
2. Install Java 17 or later, and Maestro: `curl -fsSL "https://get.maestro.mobile.dev" | bash`. On Windows, use WSL or follow the [Maestro guide](https://docs.maestro.dev).
3. Create the emulator in Android Studio: **Device Manager > Create device > Pixel 7 > API 34 (Google APIs) > name it `qa_pixel7`**.
4. Download the app: `bash mobile-tests/scripts/get-app.sh` (needs the GitHub CLI, logged in with `gh auth login`). You can also download `mda-2.3.0-….apk` from the [releases page](https://github.com/saucelabs/my-demo-app-android/releases) and save it as `mobile-tests/app.apk`.

## Run

```bash
emulator -avd qa_pixel7 -no-snapshot     # leave it running in its own terminal
npm run test:mobile                      # the 4 regression flows
bash mobile-tests/scripts/run.sh known-bugs   # proves the reported bugs
bash mobile-tests/scripts/session.sh          # no connection, slow network, refused permissions, rotation, background
```

Results are in `mobile-tests/output/`:

| File | What it holds |
| --- | --- |
| `report.html` | Result of each flow |
| `details/` | Screenshots and the steps of each flow |
| `crashes.txt` | Crashes from the device logs of all flows |
| `logcat.txt` | Device log of the last flow. Maestro clears it before each flow and keeps each flow's own log in `details/` |
| `exit-info.txt` | Android's record of why the app stopped each time |
| `environment.txt` | Device, Android, app and Maestro versions |

To run a single flow while editing it: `maestro test mobile-tests/flows/01-login-valid.yaml`.

## Flows

| Flow | Checks |
| --- | --- |
| `01-login-valid` | Valid login, and the menu changes to Log Out |
| `02-login-invalid` | Empty fields, missing password, locked-out user |
| `03-catalogue` | Four sort orders by first title and price, then opens a product |
| `04-checkout` | Two items, cart total (59.98), login, address, payment, order total (65.97), empty cart afterwards |

## Session 3: network, permissions, rotation and background

`session.sh` runs the flows in `session/` one at a time and changes the device around them: airplane mode, a 2G connection, no permissions, a turned screen, two minutes in the background, and Android closing the app. Screenshots, logs and `results.md` go to `mobile-tests/output/session/`. To run one check: `session.sh refuse-location`.

| Result | Meaning |
| --- | --- |
| Finished | All steps ran. The screenshots still need a look |
| Stopped at a check | Something was not as it should be, or a step could not be done. The reason is next to it |
| App crashed | The log has a crash of the app during this check |
| Not tested | The condition could not be set, for example because the network did not get slow |

It is not a regression suite, so it does not fail the build. The findings belong in [the session notes](../docs/04-exploratory-notes.md#session-3-mobile-demo-app).

## Design notes

- On an emulator, `prepare.sh` turns off Android's own "isn't responding" messages. In one CI run the emulator's home screen froze, its message covered the app, and all 4 flows failed although the app was fine.
- Maestro allows every permission when it starts an app, unless it is told not to. The regression flows rely on that; the permission checks turn it off.
- Every flow starts with cleared app data, so the order does not matter and one failure does not cause another.
- Elements are found by resource ID. Visible text is used only where the text is what is being checked.
- There are no fixed waits. Maestro waits for elements, with a longer limit for the first start.
- Only the **picture** of a product reacts to taps, so the flows tap the picture and not the title.
- Starting the app is retried once, because 1 of 7 starts on the first CI emulator never showed the product list. Assertions are never retried.
- The flows in `known-bugs/` check the **wrong** behaviour and pass while the bug exists. Maestro has no "expected to fail" mark as Playwright does, and a flow that merely fails does not prove a bug: it can fail for any reason.
- iOS is not covered.
