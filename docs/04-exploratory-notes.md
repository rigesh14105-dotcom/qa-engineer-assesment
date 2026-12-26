# Task 4: Exploratory sessions

## Session 1: guest website

| | |
| --- | --- |
| **Charter** | Explore booking a room with unusual dates and repeated bookings, to find ways in which a guest could pay the wrong amount or lose a booking |
| **Where** | automationintesting.online (live), v2.2, Chromium, 1280x900 and 500x900 |
| **When** | 25 December 2026 |

| What I tried | What happened | Result |
| --- | --- | --- |
| Book 2 nights with valid details | Confirmed with the right dates | OK |
| Book the same room and dates again | The whole page crashed | [BUG-WEB-01](05-bug-reports.md#bug-web-01) |
| Check-out before check-in | Total £-460, button still active | [BUG-WEB-02](05-bug-reports.md#bug-web-02) |
| Click the number of a day in the calendar | Nothing changed | OK |
| Click the empty part of a day | Price fell from £790 to £190 | Followed up |
| Finish that booking | 5 nights confirmed | [BUG-WEB-03](05-bug-reports.md#bug-web-03) |
| Submit an empty guest form | 7 messages that do not name the field | [BUG-WEB-08](05-bug-reports.md#bug-web-08) |
| Open a room that does not exist | Endless spinner | [BUG-WEB-07](05-bug-reports.md#bug-web-07) |

**Smaller observations, not reported as bugs**
- The guest form does not show the chosen dates, so a mistake is hard to notice.
- The confirmation has no booking number, no price and no mention of an email.
- After booking on a small window, the confirmation is [above the visible part of the page](evidence/notes/live-confirmation-off-screen.jpg).
- The calendar opens on the current month even when the chosen dates are in another month.
- A Single room says "Max 2 Guests".

**Next time I would try:** two people booking at the same second, a stay that starts on the day another guest leaves, dates in the past, and the page in another language.

## Session 2: admin panel

| | |
| --- | --- |
| **Charter** | Explore what an admin can see and do, and what remains possible after logging out, to find access and session problems |
| **Where** | Signed-out checks on the live site. Everything that needs a login on the same v2.2 front end running locally, with stand-in back-end services |
| **When** | 25 December 2026 |

| What I tried | What happened | Result |
| --- | --- | --- |
| Open the message list without logging in (live) | All guest names are shown | [BUG-WEB-06](05-bug-reports.md#bug-web-06) |
| Open the admin menu at phone width (live) | Nothing opens | [BUG-WEB-05](05-bug-reports.md#bug-web-05) |
| Look at the login page (live) | [A Logout button is shown](evidence/notes/live-logout-shown-when-signed-out.jpg) although nobody is logged in | Minor |
| Wrong password (local) | "Invalid credentials" | OK |
| Create a fourth room, then look as a guest (local) | It is not on the home page | [BUG-WEB-04](05-bug-reports.md#bug-web-04) |
| Log out and reuse the old token (local) | 500 error, and the token still works | [BUG-WEB-10](05-bug-reports.md#bug-web-10) |
| Set the time zone to Kathmandu, 03:15 (local) | The search uses yesterday's date | [BUG-WEB-09](05-bug-reports.md#bug-web-09) |

**Next time I would try:** two admins editing the same booking, and deleting a room that has future bookings.

## Session 3: mobile demo app

**Partly run.** Rows marked **Not run** have no result yet, neither from an emulator nor from a phone.

| | |
| --- | --- |
| **Charter** | Explore shopping in My Demo App while the connection, permissions, rotation and background state change, to find crashes and lost data |
| **App** | My Demo App Android 2.3.0 |
| **Device** | Emulator, Pixel 7 profile, Android 14 (API 34) |
| **When** | 25 December 2026, as automated runs on GitHub: [run 1](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51797373423) and [run 2](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51803895166) |

| What to try | How | What happened | Result |
| --- | --- | --- | --- |
| Start the app | Fresh data each time | Run 1: in 1 of 7 starts the product list did not appear within 30 seconds. Run 2: all 4 regression flows passed | Open question, cause unknown |
| Open the 1st product | Tap the picture | The product page opened | OK |
| Open the 2nd product | Tap the picture | Run 1: the Add to cart button did not appear. The evidence does not show whether the app crashed | Open question, [BUG-MOB-01](05-bug-reports.md#mobile-not-confirmed-yet) |
| Open the 7th product | Tap the picture | | **Not run** |
| Buy two backpacks | Cart, login, address, payment, order | Total $65.97 with delivery, order completed, cart empty afterwards | OK |
| Add one Bolt T-Shirt | Sort by price, open it, Add to cart | Run 1: one tap, and the cart badge did not show 1. The number it did show was not recorded | [BUG-MOB-02](05-bug-reports.md#mobile-not-confirmed-yet), needs a screenshot |
| Log in with a wrong password | `bod@example.com` and a wrong password | Run 1: the login screen closed, as it does after a correct login | [BUG-MOB-03](05-bug-reports.md#mobile-not-confirmed-yet), needs a screenshot |
| Remove an item from the cart | Tap Remove Item, then tap elsewhere at once | | **Not run** |
| Airplane mode while browsing and at checkout | Open a product, restart the app, then place an order. `adb shell cmd connectivity airplane-mode enable` (then `disable`) | | **Not run** |
| Airplane mode on a web page, then reconnect | Menu > WebView > `https://example.com` | | **Not run** |
| Slow network | Open a web page, then open one again and leave it while it loads. Emulator: Wi-Fi off, Extended controls > Cellular > GSM. Phone: proxy throttling | | **Not run** |
| Refuse the location permission | Menu > Geo Location > Don't allow, then Start Observing > Don't allow, then Start Observing again | | **Not run** |
| Refuse the camera permission | Menu > QR Code Scanner > Don't allow | | **Not run** |
| Rotate on the product list and in checkout | `adb shell settings put system user_rotation 1` (then `0`), with auto-rotate off | | **Not run** |
| Background and resume in checkout | Home, wait 2 minutes, reopen | | **Not run** |
| App killed in the background with items in the cart | Home, `adb shell am kill com.saucelabs.mydemoapp.android`, reopen | | **Not run** |

**Evidence from run 1:** [regression report](evidence/mobile-run-1/regression-report.html), [bug check report](evidence/mobile-run-1/bug-checks-report.html), [device and versions](evidence/mobile-run-1/environment.txt).

The rows from airplane mode down do not need a real phone: [`session.sh`](../mobile-tests/README.md#session-3-network-permissions-rotation-and-background) runs them on an emulator, by hand or with the "Mobile session" workflow.

**Needs a real phone, not run:** scanning a QR code with a real camera, login with a real fingerprint sensor, and a manufacturer's battery saver closing the app.
