# Task 4: Bug reports

**Where each bug was confirmed**
- **Live:** seen on the public practice site, with a screenshot.
- **Local:** seen on the real application code running on my own machine. The automated suites check the same thing on the public sites.
- **Not confirmed:** predicted from the source code, and not yet proven by a screenshot or a log. Listed separately at the end.

| ID | Problem | Severity | Priority | Confirmed |
| --- | --- | --- | --- | --- |
| [BUG-WEB-03](#bug-web-03) | Guest is shown £190 for a stay that costs £790 | S1 | P1 | Live |
| [BUG-WEB-06](#bug-web-06) | Guest messages can be read without logging in | S1 | P1 | Live |
| [BUG-API-01](#bug-api-01) | The word "constructor" works as an admin token | S1 | P1 | Local |
| [BUG-API-07](#bug-api-07) | Changing one date destroys the other | S1 | P1 | Local |
| [BUG-WEB-01](#bug-web-01) | Page crashes when the dates are already booked | S2 | P1 | Live |
| [BUG-WEB-10](#bug-web-10) | Logout fails and the login stays valid | S2 | P1 | Local |
| [BUG-API-08](#bug-api-08) | A client can overwrite the booking ID, and the booking is lost | S1 | P2 | Local |
| [BUG-WEB-09](#bug-web-09) | In Nepal, early-morning searches use the wrong day | S2 | P2 | Local |
| [BUG-WEB-04](#bug-web-04) | New rooms never appear on the home page | S2 | P2 | Local |
| [BUG-WEB-05](#bug-web-05) | Admin menu does not open on a phone | S2 | P2 | Live |
| [BUG-API-02](#bug-api-02) | Impossible dates are saved as "0NaN-aN-aN" | S2 | P2 | Local |
| [BUG-API-05](#bug-api-05) | Date filters return the wrong bookings | S2 | P2 | Local |
| [BUG-API-06](#bug-api-06) | Wrong values are accepted and changed silently | S2 | P2 | Local |
| [BUG-WEB-08](#bug-web-08) | Error messages do not name the field, and inputs have no labels | S3 | P2 | Live |
| [BUG-WEB-02](#bug-web-02) | Reversed dates show a negative price | S3 | P2 | Live |
| [BUG-API-03](#bug-api-03) | Bad input returns 500 instead of 400 | S3 | P3 | Live and local |
| [BUG-API-04](#bug-api-04) | Wrong credentials return 200 instead of 401 | S3 | P3 | Local |
| [BUG-WEB-07](#bug-web-07) | A room that does not exist loads for ever | S3 | P3 | Live |

Severity and priority are defined in the [test plan](02-test-plan.md#6-severity-and-priority).

**Environments**
- **Web, live:** automationintesting.online, restful-booker-platform v2.2, Chromium on desktop at 1280x900 (phone width 500x900 for BUG-WEB-05), 25 December 2026.
- **Web, local:** the same v2.2 front end, Chromium, desktop.
- **API, local:** Restful-Booker, commit `619d031`, on http://localhost:3001.

---

## BUG-WEB-03

**Guest is shown £190 for a stay that costs £790** | S1 Critical | P1 | Live

**Steps**
1. Open `/reservation/2?checkin=2028-05-10&checkout=2028-05-15` (Double Room, £150 a night). The total is £790 for 5 nights.
2. In the calendar, click once on the empty part of any single day.
3. Look at the price, then click **Reserve Now**, fill in valid guest details and click **Reserve Now** again.

**Expected:** the price always matches the nights that will be booked.

**Actual:** after one click the price becomes "£150 x 1 nights", total **£190**. The booking is still made for all 5 nights: "Booking Confirmed 2028-05-10 - 2028-05-15".

**Impact:** £600 lost on this booking, or an argument with a guest who has a lower price on screen. The guest form does not show the dates, so neither side notices.

**Likely cause:** in `BookingForm.tsx`, `handleSelect` updates the number of nights on every click, but updates the dates only when more than one day is selected.

**Evidence:** [before](evidence/BUG-WEB-03/live-1-before-5-nights-790.jpg), [after one click](evidence/BUG-WEB-03/live-2-after-one-click-190.jpg), [guest form](evidence/BUG-WEB-03/live-3-guest-form-190.jpg), [confirmation](evidence/BUG-WEB-03/live-4-confirmed-5-nights.jpg). Automated in `known-bugs.spec.ts`.

![Price after one click: 1 night, £190](evidence/BUG-WEB-03/live-2-after-one-click-190.jpg)

---

## BUG-WEB-06

**Guest messages can be read without logging in** | S1 Critical | P1 | Live

**Steps**
1. Use a new private window, so that you are not logged in.
2. Open https://automationintesting.online/api/message

**Expected:** 401 or 403, because only an admin may read messages.

**Actual:** the full list is returned: message ID, guest name, subject and whether it was read. The name from a booking I had made a minute earlier was in it.

**Impact:** anyone can see who has booked. In a real product this is a personal data breach. By the source code, one message (`/api/message/{id}`), which also holds the email, phone number and dates of stay, is not protected either. I did not open other visitors' messages on the public site to check.

**Evidence:** [response while logged out](evidence/BUG-WEB-06/live-messages-signed-out.jpg)

---

## BUG-API-01

**The word "constructor" works as an admin token** | S1 Critical | P1 | Local only

Tested only on my own copy, because the brief does not allow security tests on the public site.

**Steps**
1. Create a booking with `POST /booking`.
2. As a control, send `PATCH /booking/{id}` with the header `Cookie: token=invalid`. Result: 403, as it should be.
3. Send the same request with `Cookie: token=constructor`.
4. Send `DELETE /booking/{id}` with `Cookie: token=constructor`.

**Expected:** 403 for both, because no such token was ever issued.

**Actual:** 200 for the PATCH and 201 for the DELETE. The booking is changed and then deleted without any login.

**Impact:** anyone can change or delete every booking.

**Likely cause:** tokens are kept in a plain object (`globalLogins = {}`) and checked with `globalLogins[token]`. Every JavaScript object already has a built-in property called `constructor`, so the check passes. A `Map` or `Set`, or `Object.hasOwn()`, would fix it.

**Evidence:** [network trace (HAR)](evidence/BUG-API-01/network.har), [requests and responses](evidence/BUG-API-01/exchange.log), [server log](evidence/BUG-API-01/server.log). Automated in `auth.spec.ts`.

---

## BUG-API-07

**Changing one date destroys the other** | S1 Critical (data loss) | P1 | Local

**Steps**
1. Create a booking for 2027-03-10 to 2027-03-15.
2. Log in and send `PATCH /booking/{id}` with `{"bookingdates": {"checkin": "2027-03-12"}}`.
3. Read the booking with `GET /booking/{id}`.

**Expected:** check-in is 2027-03-12 and check-out is still 2027-03-15. The documentation lists each date as optional for a partial update.

**Actual:** 200 OK, but check-out is now `0NaN-aN-aN`. The original date is lost.

**Impact:** an ordinary change ruins the booking, and the caller is told that it worked.

**Likely cause:** `Object.assign` replaces the whole `bookingdates` object instead of merging the two dates.

**Evidence:** [network trace (HAR)](evidence/BUG-API-07/network.har), [requests and responses](evidence/BUG-API-07/exchange.log), [server log](evidence/BUG-API-07/server.log). Automated in `data-consistency.spec.ts`.

---

## BUG-WEB-01

**Page crashes when the dates are already booked** | S2 Major | P1 | Live

**Steps**
1. Open `/reservation/1?checkin=2028-03-14&checkout=2028-03-16` and book the room with valid details.
2. Open the same address again, as a second guest.
3. Click **Reserve Now**, fill in valid details and click **Reserve Now**.

**Expected:** "These dates are no longer available", with the typed details kept.

**Actual:** the whole page is replaced by "This page couldn't load". The guest does not learn that the dates are taken, and loses everything they typed.

**Why S2 and not S1:** the server correctly refuses the second booking, so there is no double booking. **Why P1:** it hits the most valuable moment on the site, and is more likely the busier the site is.

**Likely cause:** the server answers 409 without a list of errors. The page then reads `bookingErrors.length` on `undefined`: "TypeError: Cannot read properties of undefined (reading 'length')".

**Evidence:** [crash screen](evidence/BUG-WEB-01/live-page-crash.jpg). Automated in `known-bugs.spec.ts`.

![Error screen after the second booking](evidence/BUG-WEB-01/live-page-crash.jpg)

---

## BUG-WEB-10

**Logout fails and the login stays valid** | S2 Major | P1 | Local

**Steps**
1. Log in at `/admin` and copy the `token` cookie.
2. Click **Logout** with the Network tab open.
3. Send `POST /ui-api/auth/validate` with `{"token": "<copied token>"}`.

**Expected:** logout succeeds, and the token is refused afterwards.

**Actual:** `POST /ui-api/auth/logout` returns **500**. Only the browser's cookie is removed, and the old token is still accepted (200).

**Impact:** on a shared computer, or if a token leaks, logging out does not protect the account.

**Likely cause:** the page sends no body, but the route reads one with `request.json()`. Even with a body, the route never tells the auth service to delete the token.

**Evidence:** automated in `known-bugs.spec.ts`

---

## BUG-API-08

**A client can overwrite the booking ID, and the booking is lost** | S1 Critical (data loss) | P2 | Local

**Steps:** create a booking, then send `PATCH /booking/{id}` with a valid token and `{"bookingid": 900000001}`.

**Expected:** the unknown field is ignored or refused with 400.

**Actual:** the reply is 405, but the ID has changed. `GET /booking/{id}` now returns 404. Using the ID of an existing booking would leave two bookings with the same ID.

**Why P2:** the damage is serious, but only a logged-in client that sends the wrong field can cause it.

**Evidence:** automated in `data-consistency.spec.ts`

---

## BUG-WEB-09

**In Nepal, early-morning searches use the wrong day** | S2 Major | P2 | Local

**Environment:** browser time zone Asia/Kathmandu (UTC+5:45), clock at 03:15 on 20 January 2027.

**Steps**
1. Open the home page. The dates shown are 20/01/2027 and 21/01/2027.
2. Click **Check Availability** with the Network tab open.

**Expected:** the search uses `checkin=2027-01-20`.

**Actual:** it uses `checkin=2027-01-19&checkout=2027-01-20`. The "Book now" links use the correct dates, so a guest can be offered a room that is not free on the night they want.

**Impact:** every visitor in Nepal between 00:00 and 05:45. The further east of UTC, the longer it lasts. West of UTC, the same fault appears in the evening.

**Likely cause:** `toISOString()` in `Availability.tsx` converts the local date to UTC. The links use `moment(...).format()`, which does not.

**Evidence:** automated in `known-bugs.spec.ts`

---

## BUG-WEB-04

**New rooms never appear on the home page** | S2 Major | P2 | Local

**Steps:** with 3 rooms on the site, log in as admin, create a fourth room, and open the home page as a guest.

**Expected:** the new room is listed under "Our Rooms", or there is a link to see all rooms.

**Actual:** only the first 3 rooms are ever shown. The new room can be opened only by someone who knows its address or sees it under "Similar rooms".

**Impact:** the hotel cannot sell rooms that it adds.

**Likely cause:** `rooms.slice(0, 3)` in `Availability.tsx`.

**Evidence:** automated in `known-bugs.spec.ts`

---

## BUG-WEB-05

**Admin menu does not open on a phone** | S2 Major | P2 | Live

**Steps:** open `/admin` in a window 500 pixels wide and tap the menu button at the top right.

**Expected:** the menu opens, as it does on the guest pages.

**Actual:** nothing happens. Rooms, Report, Branding, Messages and Logout cannot be reached on a phone.

**Workaround:** type the page address by hand. There is none for Logout.

**Likely cause:** `Nav.tsx` uses `data-toggle` from Bootstrap 4, but the site loads Bootstrap 5, which needs `data-bs-toggle`.

**Evidence:** [menu tapped, nothing opens](evidence/BUG-WEB-05/live-menu-tapped-nothing-opens.jpg). Automated in `mobile.spec.ts`.

---

## BUG-API-02

**Impossible dates are saved as "0NaN-aN-aN"** | S2 Major | P2 | Local

**Steps:** send `POST /booking` with `"checkin": "not-a-date", "checkout": "2027-13-45"`.

**Expected:** 400 with a message about the dates.

**Actual:** 200 OK, and both dates are saved as `0NaN-aN-aN`. In the same way, 30 February is saved as 2 March, and a check-out before the check-in is accepted.

**Evidence:** [network trace (HAR)](evidence/BUG-API-02/network.har), [requests and responses](evidence/BUG-API-02/exchange.log), [server log](evidence/BUG-API-02/server.log). Automated in `negative.spec.ts`.

---

## BUG-API-05

**Date filters return the wrong bookings** | S2 Major | P2 | Local

The documentation says that both filters return dates "greater than or equal to" the given date.

| Booking: 10 to 15 March | Expected | Actual |
| --- | --- | --- |
| `?checkin=2027-03-10` (same day) | Found | **Not found** |
| `?checkout=2027-03-14` (day before check-out) | Found | **Not found** |

**Impact:** arrivals for a given day are missing from a list that uses this filter.

**Likely cause:** the check-in filter uses "greater than" without "or equal", and the check-out filter uses "less than", which is the wrong way round.

**Evidence:** automated in `data-consistency.spec.ts`

---

## BUG-API-06

**Wrong values are accepted and changed silently** | S2 Major | P2 | Local

| Sent to `POST /booking` | Expected | Actual |
| --- | --- | --- |
| `"totalprice": "abc"` | 400 | 200, saved as `null` |
| `"depositpaid": "false"` | 400 | 200, saved as **`true`** |
| `"totalprice": -50` | 400 | 200, saved as -50 |
| `"totalprice": 111.99` | 111.99, or 400 | 200, saved as 111 |
| `"firstname": ""` | 400 | 200, saved empty |

**Impact:** the second row is the worst: a deposit that was not paid is recorded as paid.

**Evidence:** automated in `negative.spec.ts` (all rows except 111.99, which I checked by hand)

---

## BUG-WEB-08

**Error messages do not name the field, and inputs have no labels** | S3 Minor | P2 | Live | Usability and accessibility

**Steps:** open a room, click **Reserve Now**, leave the guest form empty and click **Reserve Now**.

**Expected:** one message next to each field, such as "Email is required" (WCAG 2.1, 3.3.1 Error Identification).

**Actual:** seven messages in one list, in no clear order. "must not be empty" appears twice, and "size must be between 3 and 18" does not say what it refers to.

An automated scan (axe-core, WCAG 2.1 A and AA) of the same version running locally also found:

| Page | Problem | Level |
| --- | --- | --- |
| Home | 3 inputs without a label: check-in, check-out and the contact message | Critical |
| Home, reservation | 3 icon links without a name | Serious |
| Home, reservation | Low contrast on 4 and 10 elements | Serious |

**Impact:** guests have to guess what to correct, and a screen reader announces the date boxes only as "edit text".

**Evidence:** [the messages](evidence/BUG-WEB-08/live-unclear-messages.jpg). Automated in `accessibility.spec.ts`, which attaches the full scan to the report.

---

## BUG-WEB-02

**Reversed dates show a negative price** | S3 Minor | P2 | Live

**Steps:** open `/reservation/1?checkin=2027-08-15&checkout=2027-08-10`

**Expected:** a message that check-out must be after check-in, and no price.

**Actual:** "£100 x -5 nights", total **£-460**, and **Reserve Now** can still be clicked.

**Evidence:** [negative total](evidence/BUG-WEB-02/live-negative-total.jpg). Automated in `known-bugs.spec.ts`.

---

## BUG-API-03

**Bad input returns 500 instead of 400** | S3 Minor | P3 | Live and local

| Request | Expected | Actual |
| --- | --- | --- |
| `POST /booking` without `firstname`, `lastname`, `totalprice` or `bookingdates` | 400 | 500 |
| `POST /booking` with `"firstname": 123` | 400 | 500 |
| `GET /booking?checkin=not-a-date` (also seen on the public site) | 400 | 500 |

**Impact:** the caller cannot tell their own mistake from a server fault, and monitoring raises false alarms. `PUT` with missing fields correctly returns 400, so the API is also inconsistent.

**Evidence:** [500 on the public site](evidence/BUG-API-03/live-500-on-invalid-filter-date.jpg). Automated in `negative.spec.ts`.

---

## BUG-API-04

**Wrong credentials return 200 instead of 401** | S3 Minor | P3 | Local

**Steps:** send `POST /auth` with a wrong password.

**Expected:** 401. **Actual:** 200 with `{"reason": "Bad credentials"}`.

**Impact:** a client that checks only the status thinks that the login worked. Failed logins cannot be counted from the access log, so password guessing goes unnoticed.

**Evidence:** automated in `auth.spec.ts`

---

## BUG-WEB-07

**A room that does not exist loads for ever** | S3 Minor | P3 | Live

**Steps:** open `/reservation/9999?checkin=2028-04-01&checkout=2028-04-03`

**Expected:** "Room not found", with a link to the other rooms.

**Actual:** a spinner that never stops. Guests will see this from an old bookmark after a room is deleted.

**Evidence:** [endless spinner](evidence/BUG-WEB-07/live-endless-spinner.jpg). Automated in `known-bugs.spec.ts`.

---

# Mobile: not confirmed yet

I found these by reading the source of My Demo App 2.3.0. None of them counts as a confirmed bug until a screenshot or a crash log shows it.

The first emulator run (Android 14, API 34, 25 December 2026, [run 1](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51797373423)) tried the first three. It saved no screenshots, so the last column says only what its report and log show.

| ID | Expected problem | Steps to try | Severity if confirmed | Seen so far |
| --- | --- | --- | --- | --- |
| BUG-MOB-01 | App crashes when most products are opened | Tap the picture of the **second** product, and of any product from the seventh on | S1, P1 | The Add to cart button did not appear after the tap. Whether the app crashed is not known: the saved device log does not cover this check. [Report](evidence/mobile-run-1/bug-checks-report.html) |
| BUG-MOB-02 | Adding one Bolt T-Shirt adds 10 | Open "Sauce Labs Bolt T-Shirt" (sort by price, ascending) and tap Add to cart once | S2, P1 | One tap sent one add request, and the cart badge did not show 1. The number it did show was not recorded. [Report](evidence/mobile-run-1/bug-checks-report.html), [device log](evidence/mobile-run-1/BUG-MOB-02-device-log.txt) |
| BUG-MOB-03 | Any password is accepted | Log in as `bod@example.com` with a wrong password | S1, P1 | The login screen closed. [Report](evidence/mobile-run-1/bug-checks-report.html) |
| BUG-MOB-04 | App freezes for 5 seconds when an item is removed | Tap Remove Item in the cart, then tap anything else | S3, P2 | Not tried |
| BUG-MOB-05 | Missing card number shows no message | Leave only the card number empty on the payment screen | S3, P3 | Not tried |
| BUG-MOB-06 | An order is confirmed without a connection | Fill in checkout, turn on airplane mode, tap Place Order | S2, P1 | Not tried |
| BUG-MOB-07 | After location is refused, the screen looks as if it is observing and explains nothing | Menu > Geo Location > Don't allow, then Start Observing | S3, P3 | Not tried |
| BUG-MOB-08 | App crashes when a web page fails after the user has left it | Slow network: Menu > WebView, open a page, go back while it loads, turn on airplane mode | S2, P2 | Not tried |
| BUG-MOB-09 | Cart and login are lost when Android closes the app in the background | Put a product in the cart, Home, `adb shell am kill com.saucelabs.mydemoapp.android`, reopen | S2, P2 | Not tried |

`bash mobile-tests/scripts/run.sh known-bugs` checks 01 to 03 and `bash mobile-tests/scripts/session.sh` tries 06 to 09. Both save screenshots and logs.
