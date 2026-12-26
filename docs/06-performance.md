# Task 8: Performance smoke test

**Test:** [perf/smoke.js](../perf/smoke.js). 5 virtual users for 1 minute. Each user creates a booking, reads it, searches for it, deletes it and waits one second.

**Target:** Restful-Booker in Docker on the same machine (commit `619d031`). The script refuses to run against any address that is not local, so it cannot hit the public site by mistake.

**Limits:** p95 under 500 ms, errors under 1%, and over 99% of the checks passed. The last limit is there because a fast wrong answer is still a failure.

## Result

25 December 2026, on a GitHub Actions runner: [CI run](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51803895101), job "Performance smoke".

| Measure | Result | Threshold |
| --- | --- | --- |
| Requests | 1201 (19.9 per second) | - |
| p95 response time | 2.0 ms | under 500 ms |
| Median / slowest | 1.0 ms / 13.0 ms | - |
| Failed requests | 0.00% | under 1% |
| Checks passed | 100.00% | over 99% |
| Overall | **PASS** | |

## Reading the result

1. This is a smoke test. It shows that nothing is badly slow, not how many users the system can take: 5 users with a one-second pause send only about 20 requests per second.
2. The numbers look very good, because the app keeps its data in memory and there is no network between it and the test. They are a baseline to compare the next build with, not a promise about production.
3. I would look into a change of more than about 20% from the baseline in three runs in a row. One slow run on a shared CI machine is usually noise.
4. To find a real limit, I would next test on staging with a real database and raise the number of users step by step until p95 passes 500 ms.
