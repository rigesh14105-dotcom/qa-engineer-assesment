# QA Engineer assessment

Tests and test documents for a booking product, covering API, web, mobile and performance.

> **TO DO before submitting:** finish the TO DO items in `docs/04` and `docs/06`, then delete this line.

[![CI](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/workflows/ci.yml/badge.svg)](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/workflows/ci.yml)
[![Mobile](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/workflows/mobile.yml/badge.svg)](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/workflows/mobile.yml)

**Start here:** [Summary](docs/00-summary.md) · [Green CI run with sample reports](https://github.com/rigesh14105-dotcom/qa-engineer-assesment/actions/runs/51797373329) (sign in to GitHub to download them)

| Task | Where |
| --- | --- |
| 1. Requirements and design review | [docs/01-requirements-review.md](docs/01-requirements-review.md) |
| 2. Test plan and device matrix | [docs/02-test-plan.md](docs/02-test-plan.md) |
| 3. Test cases | [docs/03-test-cases.csv](docs/03-test-cases.csv), [how they were designed](docs/03-test-cases.md) |
| 4. Exploratory notes and bug reports | [docs/04-exploratory-notes.md](docs/04-exploratory-notes.md), [docs/05-bug-reports.md](docs/05-bug-reports.md) |
| 5. API automation | [api-tests/](api-tests) |
| 6. Web automation | [web-tests/](web-tests) |
| 7. Mobile automation | [mobile-tests/](mobile-tests/README.md) |
| 8. CI and performance | [.github/workflows/](.github/workflows), [perf/](perf), [docs/06-performance.md](docs/06-performance.md) |

## Setup

You need **Node.js 20 or later**. Docker is needed for the local API and the performance test, [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) for the performance test, and an Android emulator for mobile ([setup](mobile-tests/README.md)).

```bash
npm run setup      # installs packages and the three browsers
```

## Run

| Suite | Command | Report |
| --- | --- | --- |
| API, public site | `npm run test:api` | `npm run report:api` |
| API, local copy | `npm run app:start`, then `npm run test:api:local` | `npm run report:api` |
| Web, 3 browsers and a phone size | `npm run test:web` | `npm run report:web` |
| Web, Chromium only (quick) | `npm run test:web:chromium` | `npm run report:web` |
| Mobile | `npm run test:mobile` | `mobile-tests/output/report.html` |
| Performance, local only | `npm run app:start`, then `npm run test:perf` | `reports/k6-summary.md` |
| Record evidence for the web bugs | `npm run evidence:web` | `docs/evidence/` |

Addresses and logins come from environment variables with working defaults: see [.env.example](.env.example).

## Tools and versions

| Tool | Version | Why |
| --- | --- | --- |
| Playwright + TypeScript | 1.63.0 / 5.9 | One tool for API and web, three browser engines, traces of failures |
| Ajv | 8.20.0 | Checks responses against JSON Schema |
| axe-core | 4.14.1 | Accessibility scan |
| Maestro | latest | Short, readable flows that wait on their own |
| k6 | latest | Pass and fail limits are part of the script |
| GitHub Actions | - | Runs everything on each push and keeps the reports |

## How the tests are built

- **Own data.** Every test creates what it needs under a unique name and deletes it. Web tests create their own room, so they do not collide with other visitors or with each other.
- **Page objects** in `web-tests/pages`, and an API client in `api-tests/src`. Neither contains assertions.
- **No fixed sleeps.** Tests wait for something visible or for a response.
- **On failure,** the report contains a screenshot, a video and a trace.

### Known failures

Tests for reported bugs check the **correct** behaviour and are marked `knownBug('BUG-…')`. They still run every time, and they show as expected failures, so the build stays green. When a bug is fixed, its test starts to pass, Playwright reports "expected to fail, but passed", and the build turns red to remind us to remove the mark. To see the real failures, set `STRICT=1`:

```bash
STRICT=1 npm run test:api          # macOS, Linux, Git Bash
$env:STRICT=1; npm run test:api    # Windows PowerShell
```

The mobile flows for known bugs work the other way round: they pass while the bug exists ([why](mobile-tests/README.md#design-notes)).

### Decisions worth knowing

- In CI the API suite runs twice. The run against a **local copy** decides whether the build passes. The run against the **public site** is reported but does not block, because that site is shared, resets every 10 minutes and is sometimes asleep.
- The test for BUG-API-01 is a security probe, so it is skipped unless the address is local. The k6 script also refuses any address that is not local.
- Admin tests do not run at phone size, because the admin menu does not open there (BUG-WEB-05). `mobile.spec.ts` tracks that bug.
