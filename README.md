# Referral Portal Automation Suite

Playwright and TypeScript automation framework developed for the **Referral Intake Portal QA Automation Challenge**.

The objective of this submission was to prioritize the application's highest-risk functionality, build a maintainable automation framework, and clearly document any verified defects found during testing.

---

## Project Structure

```text
.
├── tests/
│   ├── api/                 # API contract and business rule validation
│   └── ui/                  # End-to-end browser workflows
├── utils/
│   └── api-client.ts        # Shared authenticated API client
├── BUGS.md                  # Verified defects
├── TESTPLAN.md              # Test strategy and prioritization
├── playwright.config.ts     # Playwright configuration
└── .github/workflows/       # GitHub Actions CI
```

---

# Prerequisites

- Node.js 20+
- npm

---

# Installation

Install the project dependencies:

```bash
npm install
```

---

# Start the Application

Run the application locally:

```bash
npm start
```

The application will be available at:

```
http://localhost:3000
```

---

# Running the Tests

Run the complete automation suite:

```bash
npm run test:all
```

Run only the API tests:

```bash
npm run test:api
```

Run only the UI tests:

```bash
npm run test:ui
```

Run tests in headed mode:

```bash
npx playwright test --headed
```

Open the Playwright HTML report:

```bash
npx playwright show-report
```

---

# Design Decisions

### Separate API and UI test layers

API and UI tests are organized independently to keep responsibilities clear.

- API tests validate authentication, business rules, request validation, and response contracts.
- UI tests validate complete user workflows through the browser.

---

### Shared authenticated API client

Authentication is centralized in a reusable `ApiClient`, allowing API tests to reuse an authenticated `APIRequestContext` instead of performing repeated login requests.

---

### Mocking external services

The ZIP code lookup feature depends on the public Zippopotam.us API.

Following the challenge requirements, UI tests mock these requests using Playwright's `page.route()` API, ensuring deterministic execution without making external network calls.

---

### Handling known defects

Confirmed application defects are documented in `BUGS.md`.

Tests exposing those defects remain active and are annotated with Playwright's `test.fail()` as recommended in the challenge instructions, preserving the expected behavior while allowing the suite to execute successfully.

---

# Project Deliverables

This repository includes:

- **TESTPLAN.md** — Testing strategy and prioritized scenarios.
- **BUGS.md** — Verified defect reports with reproduction steps and evidence.
- **Playwright Test Suite** — API and UI automation.
- **GitHub Actions Workflow** — Automated execution and Playwright report publication.

---

# Future Improvements

Given additional time, I would focus on:

- Expanding UI coverage to additional workflows.
- Cross-browser execution (Chromium, Firefox, and WebKit).
- JSON schema validation for API responses.
- Test data builders and reusable Playwright fixtures.
- Visual regression testing.

---

# Final Notes

This project intentionally focuses on quality over quantity. Rather than attempting exhaustive coverage, the framework prioritizes the application's most critical workflows while remaining easy to understand, maintain, and extend.
