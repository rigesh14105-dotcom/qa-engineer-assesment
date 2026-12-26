# Task 4: Bug reports

**Where each bug was confirmed**
- **Live:** seen on the public practice site, with a screenshot.
- **Local:** seen on the real application code running on my own machine. The automated suites check the same thing on the public sites.
- **Emulator:** seen in the demo app on an Android emulator, with a screenshot or a device log.

| ID | Problem | Severity | Priority | Confirmed |
| --- | --- | --- | --- | --- |
| [BUG-WEB-03](#bug-web-03) | Guest is shown £190 for a stay that costs £790 | S1 | P1 | Live |
| [BUG-WEB-06](#bug-web-06) | Guest messages can be read without logging in | S1 | P1 | Live |
| [BUG-API-01](#bug-api-01) | The word "constructor" works as an admin token | S1 | P1 | Local |
| [BUG-API-07](#bug-api-07) | Changing one date destroys the other | S1 | P1 | Local |
| [BUG-MOB-01](#bug-mob-01) | App crashes when the second or the seventh product is opened | S1 | P1 | Emulator |
| [BUG-MOB-03](#bug-mob-03) | Demo app accepts any password | S1 | P1 | Emulator |
| [BUG-WEB-01](#bug-web-01) | Page crashes when the dates are already booked | S2 | P1 | Live |
| [BUG-WEB-10](#bug-web-10) | Logout fails and the login stays valid | S2 | P1 | Live |
| [BUG-MOB-02](#bug-mob-02) | Adding one T-shirt puts 10 in the cart | S2 | P1 | Emulator |
| [BUG-MOB-06](#bug-mob-06) | An order is confirmed in airplane mode | S2 | P1 | Emulator |
| [BUG-API-08](#bug-api-08) | A client can overwrite the booking ID, and the booking is lost | S1 | P2 | Local |
| [BUG-WEB-09](#bug-web-09) | In Nepal, early-morning searches use the wrong day | S2 | P2 | Live |
| [BUG-WEB-04](#bug-web-04) | New rooms never appear on the home page | S2 | P2 | Live |
| [BUG-WEB-05](#bug-web-05) | Admin menu does not open on a phone | S2 | P2 | Live |
| [BUG-API-02](#bug-api-02) | Impossible dates are saved as "0NaN-aN-aN" | S2 | P2 | Local |
| [BUG-API-05](#bug-api-05) | Date filters return the wrong bookings | S2 | P2 | Local |
| [BUG-API-06](#bug-api-06) | Wrong values are accepted and changed silently | S2 | P2 | Local |
| [BUG-MOB-09](#bug-mob-09) | Cart is lost when Android closes the app in the background | S2 | P2 | Emulator |
| [BUG-MOB-08](#bug-mob-08) | App crashes when a web page fails after the user has left it | S2 | P2 | Emulator |
| [BUG-WEB-08](#bug-web-08) | Error messages do not name the field, and inputs have no labels | S3 | P2 | Live |
| [BUG-WEB-02](#bug-web-02) | Reversed dates show a negative price | S3 | P2 | Live |
| [BUG-MOB-04](#bug-mob-04) | App freezes for 5 seconds when an item is removed | S3 | P2 | Emulator |
| [BUG-API-03](#bug-api-03) | Bad input returns 500 instead of 400 | S3 | P3 | Live and local |
| [BUG-API-04](#bug-api-04) | Wrong credentials return 200 instead of 401 | S3 | P3 | Local |
| [BUG-WEB-07](#bug-web-07) | A room that does not exist loads for ever | S3 | P3 | Live |
| [BUG-MOB-05](#bug-mob-05) | An empty card number looks filled in, with no message | S3 | P3 | Emulator |
| [BUG-MOB-07](#bug-mob-07) | Refusing location or camera leaves a misleading screen | S3 | P3 | Emulator |

Severity and priority are defined in the [test plan](02-test-plan.md#6-severity-and-priority).

**Environments**
- **Web, live:** automationintesting.online, restful-booker-platform v2.2, Chromium on desktop at 1280x900 (phone width 500x900 for BUG-WEB-05), 25 December 2026. The network traces and console logs were recorded there on the same day with Chromium 153 ([run](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51814294564)).
- **Web, local:** the same v2.2 front end, Chromium, desktop. Used for the accessibility scan in BUG-WEB-08.
- **API, local:** Restful-Booker, commit `619d031`, on http://localhost:3001.
- **Mobile:** My Demo App Android 2.3.0 on an emulator (Pixel 7 profile, Android 14, API 34), 26 December 2026 UTC. BUG-MOB-01 to 03: [bug checks](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51989448504). BUG-MOB-06, 07 and 09: [session run 1](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51989448529), with the same result in [session run 2](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51996629643). BUG-MOB-04, 05, 08 and the seventh product: session run 2.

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

**Seen again** on another room (£120 a night) while recording the trace: the page showed [£160](evidence/BUG-WEB-03/price-before-booking.png), and the server saved 5 nights, which cost £640.

**Evidence:** [network trace (HAR)](evidence/BUG-WEB-03/network.har), [before](evidence/BUG-WEB-03/live-1-before-5-nights-790.jpg), [after one click](evidence/BUG-WEB-03/live-2-after-one-click-190.jpg), [guest form](evidence/BUG-WEB-03/live-3-guest-form-190.jpg), [confirmation](evidence/BUG-WEB-03/live-4-confirmed-5-nights.jpg). Automated in `known-bugs.spec.ts`.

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

**Evidence:** [crash screen](evidence/BUG-WEB-01/live-page-crash.jpg), [network trace (HAR)](evidence/BUG-WEB-01/network.har) with the 409, [console log](evidence/BUG-WEB-01/console.log) with the TypeError. Automated in `known-bugs.spec.ts`.

![Error screen after the second booking](evidence/BUG-WEB-01/live-page-crash.jpg)

---

## BUG-WEB-10

**Logout fails and the login stays valid** | S2 Major | P1 | Live

**Steps**
1. Log in at `/admin` and copy the `token` cookie.
2. Click **Logout** with the Network tab open.
3. Send `POST /ui-api/auth/validate` with `{"token": "<copied token>"}`.

**Expected:** logout succeeds, and the token is refused afterwards.

**Actual:** `POST /ui-api/auth/logout` returns **500**. Only the browser's cookie is removed, and the old token is still accepted (200).

**Impact:** on a shared computer, or if a token leaks, logging out does not protect the account.

**Likely cause:** the page sends no body, but the route reads one with `request.json()`. Even with a body, the route never tells the auth service to delete the token.

**Evidence:** [network trace (HAR)](evidence/BUG-WEB-10/network.har): logout returns 500, and the same token then still gets 200. [Console log](evidence/BUG-WEB-10/console.log). Automated in `known-bugs.spec.ts`.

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

**In Nepal, early-morning searches use the wrong day** | S2 Major | P2 | Live

**Environment:** browser time zone Asia/Kathmandu (UTC+5:45), clock at 03:15 on 20 January 2027.

**Steps**
1. Open the home page. The dates shown are 20/01/2027 and 21/01/2027.
2. Click **Check Availability** with the Network tab open.

**Expected:** the search uses `checkin=2027-01-20`.

**Actual:** it uses `checkin=2027-01-19&checkout=2027-01-20`. The "Book now" links use the correct dates, so a guest can be offered a room that is not free on the night they want.

**Impact:** every visitor in Nepal between 00:00 and 05:45. The further east of UTC, the longer it lasts. West of UTC, the same fault appears in the evening.

**Likely cause:** `toISOString()` in `Availability.tsx` converts the local date to UTC. The links use `moment(...).format()`, which does not.

**Evidence:** [the dates on screen](evidence/BUG-WEB-09/screenshot.png), 20 and 21 January, and the [network trace (HAR)](evidence/BUG-WEB-09/network.har), in which the last request asks for 19 and 20 January. Automated in `known-bugs.spec.ts`.

---

## BUG-WEB-04

**New rooms never appear on the home page** | S2 Major | P2 | Live

**Steps:** with 3 rooms on the site, log in as admin, create a fourth room, and open the home page as a guest.

**Expected:** the new room is listed under "Our Rooms", or there is a link to see all rooms.

**Actual:** only the first 3 rooms are ever shown. The new room can be opened only by someone who knows its address or sees it under "Similar rooms".

**Impact:** the hotel cannot sell rooms that it adds.

**Likely cause:** `rooms.slice(0, 3)` in `Availability.tsx`.

**Evidence:** [the home page with 3 rooms](evidence/BUG-WEB-04/screenshot.png), and the [network trace (HAR)](evidence/BUG-WEB-04/network.har) of the same page, in which the server returns 4. Automated in `known-bugs.spec.ts`.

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

# Mobile app

My Demo App is a practice app, and its source code says that the crash on the second product (BUG-MOB-01), BUG-MOB-02 and BUG-MOB-04 were put in on purpose. They are reported as a customer would meet them.

## BUG-MOB-01

**App crashes when the second or the seventh product is opened** | S1 Critical | P1 | Emulator

**Steps**
1. Start the app with fresh data. The product list is sorted by name.
2. Tap the picture of the second product, "Sauce Labs Backpack (green)".
3. Start the app again, scroll down and tap the picture of the seventh product, "Sauce Labs Bike Light".

**Expected:** the product page opens, as it does for the first product.

**Actual:** both times the app closes and the phone's home screen is shown.

**Impact:** these products cannot be bought from this list. The cart is probably lost as well, because the app keeps it only in memory (see BUG-MOB-09).

**Likely cause:** `ProductCatalogFragment.java`, line 156. The app looks the product up by its position in a list of six numbers. The second number is `null` (`NullPointerException`), and there is no seventh (`ArrayIndexOutOfBoundsException: length=6; index=6`). The shop has 24 products, so by the code everything after the sixth position crashes too. I tried only the seventh.

**Evidence**
- Second product: [before](evidence/BUG-MOB-01/1-product-list.jpg), [after the tap](evidence/BUG-MOB-01/2-app-closed.jpg), [crash in adb logcat](evidence/BUG-MOB-01/crash-logcat.txt), [Android's exit record](evidence/BUG-MOB-01/exit-info.txt)
- Seventh product: [before](evidence/BUG-MOB-01/3-seventh-product-list.jpg), [after the tap](evidence/BUG-MOB-01/4-seventh-product-app-closed.jpg), [crash in adb logcat](evidence/BUG-MOB-01/crash-seventh-product-logcat.txt)

Automated in `known-bugs/BUG-MOB-01-second-product-crash.yaml` and `session/seventh-product.yaml`.

---

## BUG-MOB-03

**Demo app accepts any password** | S1 Critical (security) | P1 | Emulator

**Steps**
1. Menu > Log In.
2. Enter `bod@example.com` and the password `definitely-wrong`, and tap Login.
3. Open the menu again.

**Expected:** an error message, and the user stays logged out.

**Actual:** the product list opens and the menu shows **Log Out**, so the user is logged in.

**Impact:** anyone who knows a customer's email address can open the account.

**Likely cause:** `loginWithEmail()` in `LoginFragment.java` checks that the password is not empty, but never compares it with anything.

**Evidence:** [menu after the login](evidence/BUG-MOB-03/logged-in-with-wrong-password.jpg). Automated in `known-bugs/BUG-MOB-03-wrong-password.yaml`.

---

## BUG-MOB-02

**Adding one T-shirt puts 10 in the cart** | S2 Major | P1 | Emulator

**Steps**
1. Sort by price, ascending, and open "Sauce Labs Bolt T-Shirt".
2. Leave the quantity at 1 and tap **Add to cart** once.

**Expected:** the cart shows 1.

**Actual:** the cart shows **10**.

**Impact:** the customer pays $159.90 instead of $15.99 if they do not notice. S2 and not S1, because the number is visible and can be changed in the cart.

**Likely cause:** `addToCart()` in `ProductDetailFragment.java` sets the quantity to 10 for this title.

**Evidence:** [quantity 1, cart 10](evidence/BUG-MOB-02/one-added-badge-shows-10.jpg), [adb logcat](evidence/BUG-MOB-02/requests-logcat.txt) with a single add request. Automated in `known-bugs/BUG-MOB-02-bolt-shirt-quantity.yaml`.

---

## BUG-MOB-06

**An order is confirmed in airplane mode** | S2 Major | P1 | Emulator

**Steps**
1. Put a product in the cart, go to checkout and log in.
2. Turn on airplane mode.
3. Fill in the address and the payment, and tap **Place Order**.

**Expected:** a message that there is no connection. The order is kept so that the customer can try again.

**Actual:** "Checkout Complete. Your order has been dispatched". The device log shows no request from the app after airplane mode was turned on.

**Impact:** the customer waits for a delivery that nobody knows about.

**Likely cause:** the Place Order button in `PlaceOrderFragment.java` opens the confirmation screen at once. It sends nothing and checks nothing, even with a connection.

**Evidence:** [review](evidence/BUG-MOB-06/1-review-in-airplane-mode.jpg), [confirmation](evidence/BUG-MOB-06/2-order-confirmed-in-airplane-mode.jpg), [adb logcat](evidence/BUG-MOB-06/airplane-mode-logcat.txt). Automated in `session/airplane-order.yaml`.

![Order confirmed in airplane mode](evidence/BUG-MOB-06/2-order-confirmed-in-airplane-mode.jpg)

---

## BUG-MOB-09

**Cart is lost when Android closes the app in the background** | S2 Major | P2 | Emulator

**Steps**
1. Put a product in the cart, go to checkout, log in and type a name.
2. Press Home. Android closes apps in the background when it needs memory. To force it: `adb shell am kill com.saucelabs.mydemoapp.android`
3. Open the app again.

**Expected:** the cart still holds the product, and the typed name is kept.

**Actual:** the checkout form opens, but the name is gone and the cart is empty. **To Payment** can still be tapped.

**Impact:** a customer who answers a call or a message in the middle of buying can lose the cart. This is more likely on phones with little memory. After two minutes in the background without being closed, everything was kept.

**Likely cause:** the cart is kept only in memory, in `SingletonClass.java`.

**Evidence:** [before](evidence/BUG-MOB-09/1-before.jpg), [form after](evidence/BUG-MOB-09/2-form-empty-after.jpg), [cart after](evidence/BUG-MOB-09/3-cart-empty-after.jpg). Automated in `session/killed-after.yaml`.

---

## BUG-MOB-08

**App crashes when a web page fails after the user has left it** | S2 Major | P2 | Emulator | Seen in 1 of 2 runs

**Steps**
1. Use a very slow connection. Menu > WebView, enter `https://example.com` and tap **Go To Site**.
2. While "Loading" is shown, press Back.
3. Turn on airplane mode for 15 seconds, then turn it off.

**Expected:** nothing happens, because the page is no longer open.

**Actual:** the app crashed 19 seconds after the page was left, 2 seconds after the connection came back. In the other run, with the same steps, the app stayed open. The result depends on when the page gives up loading.

**Impact:** the app closes while the customer is already doing something else, and the cart is probably lost with it.

**Likely cause:** `WebViewFragment.java`, line 91. When a page fails, the code calls `requireActivity()` to show a message, but the screen it belongs to is gone: `IllegalStateException: Fragment not attached to an activity`. The loading should be stopped when the user leaves.

**Evidence:** [crash in adb logcat](evidence/BUG-MOB-08/crash-logcat.txt). There is no screenshot of the crash, because it came after the last step of the script. Automated in `session/slow-leave-page.yaml`.

---

## BUG-MOB-04

**App freezes for 5 seconds when an item is removed** | S3 Minor | P2 | Emulator

**Steps:** put a product in the cart, open the cart and tap **Remove Item**.

**Expected:** the item disappears at once.

**Actual:** the item is removed, but the screen is frozen for 5 seconds first. Android logged "Skipped 299 frames" and one frame that took 5,018 ms.

**Impact:** the customer thinks that the tap did not work. Android can also offer to close an app that does not answer for 5 seconds.

**Likely cause:** `CartItemAdapter.java` runs an empty loop for 5 seconds on the thread that draws the screen.

**Evidence:** [adb logcat](evidence/BUG-MOB-04/freeze-logcat.txt), [the cart before](evidence/BUG-MOB-04/1-before-removing.jpg). Automated in `session/remove-item.yaml`.

---

## BUG-MOB-05

**An empty card number looks filled in, with no message** | S3 Minor | P3 | Emulator | Usability

**Steps:** go to the payment screen, fill in everything except the card number, and tap **Review Order**.

**Expected:** a message under the field, such as "Value looks invalid", which the app already has for this field.

**Actual:** no message. The field turns red, and so does the sample number inside it, "3258 1256 7568 7891". It looks as if a card number had been typed and refused.

**Impact:** the customer checks a number that they never typed, and does not learn that the field is empty.

**Likely cause:** `CheckoutFragment.java` shows the wrong element: `cardNumberTV`, the field's title, and not `cardNumberErrorTV`, the message.

**Evidence:** [the payment screen](evidence/BUG-MOB-05/card-number-left-empty.jpg). Automated in `session/empty-card-number.yaml`.

---

## BUG-MOB-07

**Refusing location or camera leaves a misleading screen** | S3 Minor | P3 | Emulator | Usability

| Steps | Expected | Actual |
| --- | --- | --- |
| Menu > Geo Location > **Don't allow**. Tap Start Observing > **Don't allow**. Tap Start Observing again | A message that location is off, and a way to turn it on | **Stop Observing** is active, as if it were working. The coordinates stay empty and nothing explains why |
| Menu > QR Code Scanner > **Don't allow** | One question, then a message that the scanner needs the camera | The same question appears again at once. After the second refusal the product list opens without a word, and Back leads to a black scanner |

**Impact:** the customer thinks that the feature is broken. After two refusals Android does not ask again, so the only way out is the phone's settings, which the app never mentions.

**Evidence:** location: [question](evidence/BUG-MOB-07/location-1-question.jpg), [after refusing twice](evidence/BUG-MOB-07/location-2-after-refusing-twice.jpg). Camera: [asked again](evidence/BUG-MOB-07/camera-1-asked-again-at-once.jpg), [black scanner](evidence/BUG-MOB-07/camera-2-black-scanner.jpg).
