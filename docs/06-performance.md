# Task 8: Performance smoke test

**Test:** [perf/smoke.js](../perf/smoke.js). 5 virtual users for 1 minute. Each user creates a booking, reads it, searches for it, deletes it and waits one second.

**Target:** Restful-Booker in Docker on the same machine (commit `619d031`). The script refuses to run against any address that is not local, so it cannot hit the public site by mistake.

**Limits:** p95 under 500 ms, errors under 1%, and over 99% of the checks passed. The last limit is there because a fast wrong answer is still a failure.

## Result

> **TO DO:** paste the table from the "Performance smoke" job in the CI run (it is on the run's summary page), or from `npm run test:perf`, then delete this line.

| Measure | Result | Threshold |
| --- | --- | --- |
| Requests | | - |
| p95 response time | | under 500 ms |
| Failed requests | | under 1% |
| Checks passed | | over 99% |

## Reading the result

1. This is a smoke test. It shows that nothing is badly slow, not how many users the system can take: 5 users with a one-second pause send only about 20 requests per second.
2. The numbers will look very good, because the app keeps its data in memory and there is no network between it and the test. They are a baseline to compare the next build with, not a promise about production.
3. I would look into a change of more than about 20% from the baseline in three runs in a row. One slow run on a shared CI machine is usually noise.
4. To find a real limit, I would next test on staging with a real database and raise the number of users step by step until p95 passes 500 ms.
