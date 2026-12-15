# Playwright E2E & API Test Suite

End-to-end, API and performance test automation suite built with Playwright, TypeScript and k6, running on GitHub Actions.

[![CI](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/ci.yml)
[![Nightly](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/nightly.yml/badge.svg)](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/nightly.yml)
[![Performance](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/performance.yml/badge.svg)](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/performance.yml)

## Live report

The latest nightly run is published here:
**https://garciaedd323.github.io/playwright-e2e-api-suite/**

## What's tested

### E2E — [SauceDemo](https://www.saucedemo.com)

- **Login:** valid user, wrong password, locked-out user, empty fields
- **Inventory:** sort by price (low to high) and by name (Z to A)
- **Cart:** add and remove products, cart badge count
- **Checkout:** complete a purchase, required-field validation

### API — [Restful-Booker](https://restful-booker.herokuapp.com)

- **Health check:** `GET /ping`
- **Create** a booking and verify the response body
- **Update** a booking with an auth token
- **Delete** a booking and confirm it returns `404` afterwards

Tests are tagged `@smoke` (critical paths) or `@regression` (everything else).

### Performance — [QuickPizza](https://quickpizza.grafana.com)

- **Smoke, authenticated flow and load** tests with k6 (see [Performance tests](#performance-tests))

## Tech stack

- [Playwright](https://playwright.dev) + TypeScript
- Page Object Model (`src/pages`)
- Custom fixtures with setup and teardown (`src/fixtures`)
- [k6](https://k6.io) for performance testing (`performance`)
- ESLint (`eslint-plugin-playwright`) and `tsc` type checking
- GitHub Actions + GitHub Pages

## Project structure

```
src/
  pages/       Page objects (Login, Inventory, Cart, Checkout)
  fixtures/    Page fixtures and API fixtures (auth token, test booking)
tests/
  e2e/         Browser tests (Chromium, Firefox, WebKit)
  api/         API tests (no browser)
test-data/     Users and booking payloads
performance/   k6 scripts (smoke, authenticated flow, load)
.github/
  workflows/   ci.yml, nightly.yml and performance.yml
```

## How to run locally

Requires Node.js 22 or later.

```bash
npm ci
npx playwright install --with-deps
npx playwright test
```

Useful variations:

```bash
npm run test:smoke                  # only @smoke tests
npx playwright test --project=api   # only API tests
npm run report                      # open the last HTML report
```

Default URLs work out of the box. To override them, copy `.env.example` to `.env`.

## Performance tests

Performance tests use [k6](https://k6.io) against [QuickPizza](https://quickpizza.grafana.com), Grafana's public demo app built for load testing practice. The load is kept small on purpose because it is a shared public service.

| Script          | Type            | Load                                                     | What it checks                                                                                                    |
| --------------- | --------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `smoke.js`      | Smoke           | 2 VUs for 30 s                                           | `GET /api/quotes` returns 200 and a list of quotes                                                                |
| `pizza-flow.js` | Functional flow | 3 VUs for 30 s                                           | Logs in once in `setup()`, then each VU gets quotes and requests a pizza with an authenticated `POST /api/pizza` |
| `load.js`       | Load            | Ramp up to 10 VUs in 30 s, hold for 1 min, ramp down in 30 s | Response time and error rate under sustained load                                                             |

**Thresholds:** a run fails if the p95 response time goes over its limit, if more than 1% of requests fail, or if fewer than 99% of checks pass. The flow test also has per-endpoint thresholds (using k6 groups), so a slow endpoint cannot hide behind a fast one.

**Results** (GitHub-hosted runner):

| Test  | Endpoint                   | p95    | Errors |
| ----- | -------------------------- | ------ | ------ |
| Smoke | `GET /api/quotes`          | 32 ms  | 0%     |
| Load  | `GET /api/quotes` (10 VUs) | 41 ms  | 0%     |
| Flow  | `GET /api/quotes`          | 15 ms  | 0%     |
| Flow  | `POST /api/pizza`          | 126 ms | 0%     |

> Latency is measured from GitHub's runners, close to the server. Users in Colombia would add about 350 ms of network latency.

k6 is not an npm package, so `npm ci` does not install it. To run the scripts locally, [install k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) and run `k6 run performance/smoke.js`.

## CI strategy

| Workflow        | When                                  | What runs                                                       | Time     |
| --------------- | ------------------------------------- | --------------------------------------------------------------- | -------- |
| **CI**          | Every push and pull request to `main` | Lint, type check, Chromium + API (16 tests)                     | ~45 s    |
| **Nightly**     | Every day at 07:00 UTC, or manually   | All browsers + API (40 tests), report published to GitHub Pages | ~1.5 min |
| **Performance** | Manually                              | k6 smoke → authenticated flow → load                            | ~3.5 min |

Fast feedback on every change; full cross-browser coverage once a day. The nightly run also catches problems in the external sites even when the code did not change. Performance tests run from fastest to slowest, so a broken smoke or flow test stops the run before the 2-minute load test starts.
