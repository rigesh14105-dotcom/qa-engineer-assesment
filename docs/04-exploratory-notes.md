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

> **TO DO - not run yet.** Fill in the last two columns from your own session on an emulator or phone, then delete this line.

| | |
| --- | --- |
| **Charter** | Explore shopping in My Demo App while the connection, permissions, rotation and background state change, to find crashes and lost data |
| **App** | My Demo App Android 2.3.0 |
| **Device** | _model, Android version, emulator or real_ |
| **When** | _date, 45 to 60 minutes_ |

| What to try | How | What happened | Result |
| --- | --- | --- | --- |
| Open the 1st, 2nd and 7th product | Tap the pictures | | |
| Add one Bolt T-Shirt | Sort by price, open it, Add to cart | | |
| Remove an item from the cart | Tap Remove Item, then tap elsewhere at once | | |
| Log in with a wrong password | `bod@example.com` / `wrong` | | |
| Airplane mode while browsing and at checkout | `adb shell cmd connectivity airplane-mode enable` (then `disable`) | | |
| Slow network | Emulator: Extended controls > Cellular > EDGE. Phone: proxy throttling | | |
| Refuse the location permission | Menu > Geo Location > Don't allow, twice | | |
| Refuse the camera permission | Menu > QR Code Scanner > Don't allow | | |
| Rotate on every checkout screen | `adb shell settings put system user_rotation 1` (then `0`), with auto-rotate off | | |
| Background and resume in checkout | Home, wait 2 minutes, reopen | | |
| App killed in the background with items in the cart | Home, `adb shell am kill com.saucelabs.mydemoapp.android`, reopen | | |
