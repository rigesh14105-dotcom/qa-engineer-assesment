# Task 1: Requirements and design review

> **Story:** As a customer, I can book a service for a future date and time on the web or in the mobile app. A slot holds one booking. I can cancel my booking before the service starts and get a refund. Admins can change any booking's status. Prices are shown in the user's currency. Users get a push notification and an email when the booking is confirmed. The app works offline.

**Verdict: not ready for testing.** Points 1 to 4 can cost money or break a promise to a customer, so I would ask for answers to those before anyone starts building. The rest can be settled during development.

## Ambiguities, missing rules and risks

| # | What the story says | Why it is a problem | Question for the product owner |
| --- | --- | --- | --- |
| 1 | "A slot holds one booking" | Two customers can press Book at the same moment, one on the web and one in the app. The story does not say who wins, what the other person sees, or whether they can be charged first and refused after. | When exactly is a slot taken: when it is selected, when payment starts, or when the booking is saved? Is it held during checkout, for how long, and what does the losing customer see? |
| 2 | "The app works offline" | This conflicts with point 1. A phone without a connection cannot know whether a slot is free, so an offline booking may fail hours later. | Offline, can a customer only view bookings, or also create and cancel them? If a queued booking fails on sync, how and when do we tell the customer? |
| 3 | "Cancel … and get a refund" | Payment is never mentioned. It is unclear what is refunded, how much, how quickly, or what happens when the refund itself fails. | When does the customer pay? Is a refund always 100%, even one minute before the start? Who pays the card fees? What does the customer see while a refund is pending or has failed? |
| 4 | "Admins can change any booking's status" | "Any" allows COMPLETED back to PENDING, or CANCELLED back to CONFIRMED after the slot has been sold again. Either can create a double booking or a wrong refund. | Which status changes are allowed? (My proposal is below.) Does cancelling as an admin always refund? Who can see the history of who changed what? |
| 5 | "Before the service starts" | The boundary is undefined: is cancelling at exactly 10:00 for a 10:00 service allowed? A phone with a wrong clock would also give a different answer from the server. | Is the cut-off the start time itself or earlier, such as 2 hours before? Do we agree that only the server's clock counts? What if the service starts early and is already IN_PROGRESS? |
| 6 | "Future date and time" | No time zone is given. In Nepal (UTC+5:45) "today" starts before it does in UTC, so a date can be a day out. I found exactly this fault in the practice site ([BUG-WEB-09](05-bug-reports.md#bug-web-09)). | Are times shown in the time zone of the service or of the customer? How soon and how far ahead can people book? Do opening hours and holidays apply? |
| 7 | "Shown in the user's currency" | It does not say how we know the user's currency, whose exchange rate applies, or when it is fixed. A refund at a different rate returns a different amount. | Does the currency come from the profile, the phone or the location? Is the customer charged in that currency or is it display only? Is the rate fixed at booking, and is the same rate used for the refund? |
| 8 | "When the booking is confirmed" | Nothing says what confirms a booking. If an admin has to do it, a PENDING booking could block a slot for days. | Is confirmation automatic after payment, or done by an admin? Does PENDING block the slot, and when does it expire? |
| 9 | "Push notification and an email" | Only confirmation is covered. Web users have no push, app users can refuse permission, and either message can fail or arrive twice. | Do we also notify on cancellation, change, refund and reminder? Is email the fallback when push is off? Which screen opens when a push is tapped, and what if the user is logged out? |
| 10 | "A slot" | Length, gaps between services and number of staff are not defined. With three hairdressers, does 10:00 hold one booking or three? | Is a slot tied to a staff member, a room or the whole business? How long is it, and can services of different lengths overlap? |
| 11 | "On the web or in the mobile app" | Nothing says how quickly a change on one appears on the other. A customer may cancel on the web and still see the booking in the app. | How stale may the app be? Which app versions must keep working after a server release? |
| 12 | Not mentioned | Rescheduling, no-shows, limits per customer, guest checkout and accessibility are missing. | Is rescheduling in this release, or is it cancel and rebook? Can one customer hold unlimited PENDING slots? Which accessibility level do we aim for (I suggest WCAG 2.1 AA)? |

### Proposed status rules (to confirm)

| From \ To | CONFIRMED | IN_PROGRESS | COMPLETED | CANCELLED |
| --- | --- | --- | --- | --- |
| **PENDING** | Yes | No | No | Yes |
| **CONFIRMED** | - | Yes, from the start time | No | Yes, with refund rules |
| **IN_PROGRESS** | No | - | Yes | Admin only, with a reason |
| **COMPLETED** | No | No | - | No (refund is a separate action) |
| **CANCELLED** | No, make a new booking | No | No | - |

## Acceptance criteria

Values in [brackets] are my assumptions for the product owner to confirm.

**AC1: Two customers, one slot**
- **Given** the 10:00 slot tomorrow is free, and customers A and B both have it open
- **When** both confirm at the same moment, one on the web and one in the app
- **Then** exactly one booking is saved, and the other customer sees "This slot has just been taken" with other free times
- **And** the customer who lost is not charged

**AC2: Cancel in time**
- **Given** I have a CONFIRMED, paid booking for 10:00 today
- **When** I cancel at 09:59 by the server's clock
- **Then** the status becomes CANCELLED, the slot can be booked again at once, and a refund of [100%] of the amount I paid is started in the currency I paid in

**AC3: Cancel too late**
- **Given** I have a CONFIRMED booking for 10:00 today
- **When** I try to cancel at 10:00 or later by the server's clock
- **Then** the booking does not change, and I am told that the cancellation period has ended

**AC4: Confirmation messages**
- **Given** my booking is PENDING and I have turned off push notifications
- **When** the booking becomes CONFIRMED
- **Then** I receive exactly one email within [2 minutes], showing the service, the price, and the date and time with its time zone
- **And** the app shows the booking as CONFIRMED the next time I open it

**AC5: Offline**
- **Given** I have opened "My bookings" before and my phone is now offline
- **When** I open the app
- **Then** I see my saved bookings with the time they were last updated
- **And** Book and Cancel are [disabled, with the message "You are offline"]

**AC6: Status rules for admins**
- **Given** a booking is CANCELLED
- **When** an admin tries to set it to CONFIRMED
- **Then** the change is refused with a reason, and the attempt is recorded with the admin's name and the time

## Design review

The brief I received does not include a Figma link, so I could not compare the story with a design. These are the screen states I would expect a design to cover.

| Screen | Empty | Loading | Error | Offline |
| --- | --- | --- | --- | --- |
| Service list | No services match the filter | Skeleton list | Could not load, with Retry | Saved list with its age |
| Time slots | No free times on this day, with the next free day | Slots loading | Slot taken while choosing | Booking disabled, with the reason |
| Checkout | - | Payment in progress, button locked | Payment declined; paid but booking failed | Connection lost while paying |
| My bookings | No bookings yet, with a link to services | Skeleton list | Could not load, with Retry | Saved bookings with their age |
| Booking detail | - | Cancelling in progress | Too late to cancel; refund failed | Cancel disabled, with the reason |
