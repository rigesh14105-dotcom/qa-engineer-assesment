# Task 3: Test case design

The 25 test cases are in **[03-test-cases.csv](03-test-cases.csv)**. GitHub shows it as a table, and it can be opened in Excel or imported into TestRail.

| Area | Cases | Count |
| --- | --- | --- |
| Room booking (guest) | TC-01 to TC-12 | 12 |
| Booking management (admin) | TC-13 to TC-18 | 6 |
| ServeEasy mobile app | TC-19 to TC-25 | 7 |

"Fails: BUG-..." in the last column means that the case fails today and the bug has been reported.

The ServeEasy cases cannot be run yet, because there is no build. Their expected results assume the answers proposed in [Task 1](01-requirements-review.md), such as a 10-minute slot hold, and will change if the product owner decides otherwise.

## How the cases were chosen

**Boundary values** - TC-02, 03, 04, 09, 10, 17, 24. Tested just below, on and just above each limit, because that is where "less than" and "less than or equal to" get mixed up.

**Equivalence partitioning** - TC-01, 05, 06, 15, 22. One value stands for each group that should behave the same, which keeps the number of cases small.

**State transition** - TC-07, 11, 12, 14, 16, 18, 19, 23, 25. A room night is a small state machine, and the invalid arrow is where the worst bug was:

```mermaid
stateDiagram-v2
    [*] --> Free
    Free --> Booked: guest books (TC-01, TC-14)
    Booked --> Free: admin deletes (TC-16)
    Booked --> Booked: second guest books, must be refused (TC-07, TC-25)
```

**Decision tables** - TC-08, 13, 20, 21.

*A. Can this stay be booked when the 10th to the 15th is taken? (TC-08)*

| New stay | Starts before the 15th | Ends after the 10th | Result |
| --- | --- | --- | --- |
| 8th-10th | Yes | No | Accept |
| 8th-11th | Yes | Yes | Refuse |
| 11th-14th | Yes | Yes | Refuse |
| 14th-17th | Yes | Yes | Refuse |
| 8th-17th | Yes | Yes | Refuse |
| 15th-17th | No | Yes | Accept |

*B. Admin login (TC-13)*

| Username | Password | Result |
| --- | --- | --- |
| Correct | Correct | Log in |
| Correct | Wrong or empty | "Invalid credentials" |
| Wrong | Correct, wrong or empty | "Invalid credentials" |

*C. How does the customer learn that a booking is confirmed? (TC-20, TC-21)*

| Push allowed | Online | Push | Email | Status in the app |
| --- | --- | --- | --- | --- |
| Yes | Yes | At once | Yes | Updates |
| Yes | No | After reconnecting, once | Yes | Updates after reconnecting |
| No | Yes | None | Yes | Updates when opened |
| No | No | None | Yes | Updates after reconnecting |
