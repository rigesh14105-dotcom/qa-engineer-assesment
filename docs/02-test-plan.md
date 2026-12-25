# Task 2: Test plan for the booking product (web and mobile release)

**Goal:** customers can book and cancel safely, and admins can run the bookings. **Assumption:** the first market is Nepal, so Android comes before iOS.

## 1. Scope and approach

**In:** browse, book, pay, cancel and refund (web and app); admin services and status changes; push, email, offline and permissions; API; accessibility basics (WCAG 2.1 AA). **Out:** full load test, penetration test, the payment provider's own pages, tablets.

- **API first:** business rules are tested here because it is fast and stable (about 70% of the automation).
- **Web UI:** a few complete journeys on each browser, not every rule (about 20%).
- **Mobile:** smoke journeys on an emulator (about 10%), device behaviour by hand on real phones.
- **Exploratory:** two 60-minute charters for each new feature. **Performance:** k6 smoke on every push against a local copy (p95 under 500 ms, errors under 1%).

## 2. What I test first, and why

| Order | Risk | Likely | Impact | How |
| --- | --- | --- | --- | --- |
| 1 | The same slot is sold twice | High | High | Parallel API requests, then web and app together |
| 2 | Wrong price, charge or refund | Medium | High | Decision table through the API |
| 3 | Someone sees or changes another person's booking | Medium | High | API tests for each role and with no login |
| 4 | Wrong day or time (time zones) | High | Medium | Boundaries around midnight in UTC+5:45, UTC and UTC-8 |
| 5 | Connection lost during booking | High | Medium | By hand on real phones, with proxy throttling |
| 6 | Invalid status changes | Medium | Medium | State-transition tests through the API |

## 3. Browser and device matrix

| Priority | Platform | Real or emulated | When |
| --- | --- | --- | --- |
| P1 | Chrome, Windows, 1920x1080 | Real | Every push |
| P1 | Android 16, Pixel, 1080x2400 | Emulator, plus a real phone | Every push / release |
| P1 | Android 14 or 15, low-cost Samsung or Xiaomi, 720x1600 | **Real** | Release |
| P1 | iOS 26, iPhone 13 to 15, Safari and app | **Real** | Release |
| P2 | Safari on macOS; Firefox and Edge on Windows, 1366x768 | WebKit and Firefox in CI, rest real | Nightly / release |
| P2 | iOS 27, latest iPhone | Real or device cloud | Release |
| P3 | Android 11 and 17 | Emulator | Release |

About 75% of phones in Nepal run Android ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/nepal)). Android 16 is the most used version and Android 17 is still at about 1% ([Android Authority](https://androidauthority.com/android-distribution-numbers-october-2026-3729798)). iOS 26 and 27 cover about 91% of iPhones ([TelemetryDeck](https://telemetrydeck.com/survey/apple/iOS/majorSystemVersions/)). Our own analytics should replace these numbers. Push, weak networks and battery saving need real phones.

## 4. Environments, data, entry and exit

- **Local (Docker):** API, performance and security probes, with fresh data on every start. **Staging:** web, mobile, exploratory and payment sandbox, reset nightly, no real customer data. **Production:** one smoke test after release with a marked test account.
- **Data:** automated tests create their own records with unique names and delete them. Time-based cases set the server's clock.
- **Start when** the blocking questions from [Task 1](01-requirements-review.md) are answered, the smoke suite passes on staging, and accounts and devices are ready.
- **Release when** all P1 cases have run, 95% of all cases pass, no S1 or S2 is open, each open S3 is accepted by the product owner, and the nightly regression has been green three times in a row.
- **Stop when** the smoke suite fails or a customer cannot complete a booking.

## 5. Regression: automated or manual

The regression suite is every case marked "Yes" in [the test cases](03-test-cases.csv), plus one test for each fixed S1 or S2. Smoke runs on every push (under 10 minutes), the full suite nightly.

| Automated | Why | Manual | Why |
| --- | --- | --- | --- |
| Booking, cancel and status rules (API) | Many combinations, stable | Push, permissions, background and resume | The phone's own behaviour is the thing under test |
| Two users, one slot (API) | People cannot repeat exact timing | Look, wording, ease of use | Needs human judgement |
| 6 to 8 web and 4 mobile journeys | Repeated every release | New features in their first sprint | Screens still change |

## 6. Severity and priority

Severity is the damage, set by QA. Priority is the order of fixing, agreed with the product owner.

- **S1 Critical:** money or data lost, a security hole, or a main journey blocked. **S2 Major:** a main feature is broken but there is a workaround. **S3 Minor:** a small fault that does not stop the task. **S4 Trivial:** cosmetic.
- **P1:** fix now, blocks the release. **P2:** in this release. **P3:** in a later release. **P4:** when convenient.

They can differ: a misspelt company name on the home page is S4 but P1.
