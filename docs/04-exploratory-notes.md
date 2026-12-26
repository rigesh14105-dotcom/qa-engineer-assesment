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

**Later on 25 December,** BUG-WEB-04, 09 and 10 were also confirmed on the live site, with network traces.

**Next time I would try:** two admins editing the same booking, and deleting a room that has future bookings.

## Session 3: mobile demo app

| | |
| --- | --- |
| **Charter** | Explore shopping in My Demo App while the connection, permissions, rotation and background state change, to find crashes and lost data |
| **App** | My Demo App Android 2.3.0 |
| **Device** | Emulator, Pixel 7 profile, Android 14 (API 34) |
| **When** | 25 and 26 December 2026 (UTC) |
| **How** | Scripted runs on GitHub, judged from their screenshots and device logs: [bug checks](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51989448504), [session run 1](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51989448529) and [session run 2](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51996629643) |

| What was tried | What happened | Result |
| --- | --- | --- |
| Open the 1st product | The product page opened | OK |
| Open the 2nd and the 7th product | The app crashed both times | [BUG-MOB-01](05-bug-reports.md#bug-mob-01) |
| Add one Bolt T-Shirt | The cart showed 10 | [BUG-MOB-02](05-bug-reports.md#bug-mob-02) |
| Remove the only item from the cart | It worked, after the screen had been frozen for 5 seconds | [BUG-MOB-04](05-bug-reports.md#bug-mob-04) |
| Leave only the card number empty | No message, and the sample number in the field turns red | [BUG-MOB-05](05-bug-reports.md#bug-mob-05) |
| Log in with a wrong password | Logged in | [BUG-MOB-03](05-bug-reports.md#bug-mob-03) |
| Buy two backpacks | Total $65.97 with delivery, order completed, cart empty afterwards | OK |
| Airplane mode: open a product, then restart the app | Both worked, because the products are stored in the app | OK |
| Airplane mode: place an order | "Your order has been dispatched", although nothing was sent | [BUG-MOB-06](05-bug-reports.md#bug-mob-06) |
| Airplane mode: open a web page that was open before | The page was shown again from the phone's storage, with no word about the connection | OK |
| Slow network (2G speed): open a web page | Run 1: "Loading" for a minute, then `net::ERR_TIMED_OUT`. Run 2: "Loading" for two minutes. At normal speed the page took about 4 seconds | See the observations |
| Slow network: leave a loading page, then lose the connection | Run 1: nothing happened. Run 2: the app crashed | [BUG-MOB-08](05-bug-reports.md#bug-mob-08) |
| Refuse location twice | The screen looks as if it is observing, with empty coordinates | [BUG-MOB-07](05-bug-reports.md#bug-mob-07) |
| Refuse the camera | Asked again at once, then a black scanner | [BUG-MOB-07](05-bug-reports.md#bug-mob-07) |
| Turn the phone on the product list and on the address form | The app stays upright, and the typed name and the cart are kept | OK |
| Two minutes in the background during checkout | The typed name and the cart are kept | OK |
| Android closes the app in the background during checkout | The typed name and the cart are gone | [BUG-MOB-09](05-bug-reports.md#bug-mob-09) |

The checks that ran in both sessions gave the same result both times, except the two on a slow network.

**Smaller observations, not reported as bugs**
- When a web page fails, the customer sees a [technical code](evidence/notes/mobile-slow-page-raw-error.jpg) (`net::ERR_TIMED_OUT`) and not an explanation.
- Shopping without a connection never shows an "offline" message.
- The [order review](evidence/BUG-MOB-06/1-review-in-airplane-mode.jpg) says "1 Items", and "Truro," keeps its comma when no region is entered.
- In the [first run](evidence/mobile-run-1/regression-report.html), 1 of 7 starts did not show the product list. In [a later run](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51996629596) no start did, and the screenshots showed why: the emulator's own home screen had frozen, and its message "Pixel Launcher isn't responding" covered the app. This may also be what happened the first time. The test script now turns such messages off.

**Needs a real phone, not run:** scanning a QR code with a real camera, login with a real fingerprint sensor, and a manufacturer's battery saver closing the app.

**Next time I would try:** a new web page in airplane mode and then reconnecting, losing the connection in the middle of a request, a second user on the same phone, and large text in the phone's accessibility settings.
