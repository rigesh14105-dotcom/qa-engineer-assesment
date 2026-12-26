# Summary

**Main risks found**
1. **Wrong price.** One click in the calendar shows a guest £190 for a stay that costs £790, and the booking goes through ([BUG-WEB-03](05-bug-reports.md#bug-web-03)). I would stop a release for this.
2. **Open data and weak access control.** Guest messages can be read without logging in ([BUG-WEB-06](05-bug-reports.md#bug-web-06)), logout does not end the session ([BUG-WEB-10](05-bug-reports.md#bug-web-10)), and the API accepts a word that is not a token ([BUG-API-01](05-bug-reports.md#bug-api-01)).
3. **The unhappy path.** The server refuses double bookings correctly, but the page crashes instead of telling the guest ([BUG-WEB-01](05-bug-reports.md#bug-web-01)).
4. **Dates.** Time zones, reversed dates, impossible dates and date filters all go wrong somewhere. For a booking product this is the area I trust least.
5. **The demo app.** It crashes when the second or the seventh product is opened ([BUG-MOB-01](05-bug-reports.md#bug-mob-01)), accepts any password ([BUG-MOB-03](05-bug-reports.md#bug-mob-03)) and confirms orders in airplane mode ([BUG-MOB-06](05-bug-reports.md#bug-mob-06)).
6. **Requirements.** "Works offline" and "a slot holds one booking" conflict. This needs a decision before development starts ([Task 1](01-requirements-review.md)).

**What I would test next**
- Two people booking the same slot at the same moment, with parallel API requests that check for exactly one success.
- Stays that touch: one guest leaves on the day the next arrives.
- Payment and refunds in the provider's sandbox, including a payment that succeeds when the booking fails.
- Push, permissions and weak networks on low-cost Android phones.

**What I would not automate**
- Push notifications and battery behaviour: slow and unreliable to automate, and the phone itself is what is being tested. The permission checks here are scripted only to collect evidence, not as a regression test.
- Look, wording and ease of use: these need a person.
- Screens that are still changing every week.
- Every validation rule through the browser: the API tests cover them in milliseconds, so the browser suite keeps only a few.
