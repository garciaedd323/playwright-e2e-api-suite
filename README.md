# Playwright E2E & API Test Suite

End-to-end and API test automation suite built with Playwright and TypeScript, running on GitHub Actions.

[![CI](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/ci.yml)
[![Nightly](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/nightly.yml/badge.svg)](https://github.com/garciaedd323/playwright-e2e-api-suite/actions/workflows/nightly.yml)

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

## Tech stack

- [Playwright](https://playwright.dev) + TypeScript
- Page Object Model (`src/pages`)
- Custom fixtures with setup and teardown (`src/fixtures`)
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
.github/
  workflows/   ci.yml and nightly.yml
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

## CI strategy

| Workflow | When | What runs | Time |
|---|---|---|---|
| **CI** | Every push and pull request to `main` | Lint, type check, Chromium + API (16 tests) | ~45 s |
| **Nightly** | Every day at 07:00 UTC, or manually | All browsers + API (40 tests), report published to GitHub Pages | ~1.5 min |

Fast feedback on every change; full cross-browser coverage once a day. The nightly run also catches problems in the external sites even when the code did not change.
