# Engineering Notes — Referral Portal Automation

This document provides a brief overview of how to run the test suite, the main design decisions behind the framework, and what I would improve with additional time.

The goal of this project was not to automate every possible scenario, but to prioritize the application's highest-risk functionality while keeping the framework simple, maintainable, and aligned with Playwright best practices.

---

# Running the Project

## Install dependencies

Requires **Node.js 20+**.

```bash
npm install
```

## Start the application

Run the application in a dedicated terminal.

```bash
npm start
```

The application will be available at:

```
http://localhost:3000
```

## Run the test suite

Open a second terminal and execute the desired suite.

Run all tests:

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

Generate and open the Playwright report:

```bash
npx playwright show-report
```

---

# Key Design Decisions

## Separate API and UI tests

The test suite is organized into separate `api` and `ui` folders to keep responsibilities clear.

- **API tests** validate business rules, request validation, response codes, and data persistence directly through the backend.
- **UI tests** focus on the user experience by validating end-to-end workflows such as authentication, referral creation, form validation, and ZIP code lookup behavior.

Keeping these concerns separate makes the suite easier to maintain and troubleshoot.

---

## Reusable authenticated API client

Authentication is handled through a shared `ApiClient` helper instead of logging in before every API test.

The helper authenticates once, creates an authenticated `APIRequestContext`, and reuses it across the API suite. This reduces duplicated setup code and keeps execution fast.

---

## Mocking third-party services

The challenge specifies that tests must not call external services.

To comply with this requirement, the ZIP code lookup is mocked using Playwright's `page.route()` API, allowing the UI tests to validate both successful and unsuccessful lookup scenarios without relying on the public Zippopotam.us service.

---

## Handling known defects

Three confirmed defects were identified during testing and documented in `BUGS.md`.

Rather than weakening assertions to make the suite pass, the affected tests are marked with Playwright's `test.fail()` annotation, as suggested in the challenge instructions. This keeps the expected behavior documented while allowing the test suite to continue running until the defects are fixed.

---

# What I Would Improve With More Time

If this framework were to continue beyond the scope of the challenge, I would focus on:

- Expanding UI coverage to additional user workflows and edge cases.
- Running the UI suite across Chromium, Firefox, and WebKit to increase cross-browser confidence.
- Adding JSON schema validation for API responses.
- Introducing test data builders and custom Playwright fixtures to reduce duplication.
- Adding visual regression testing for key application screens.

---

# Final Notes

I approached this challenge by focusing on the areas that provide the highest confidence with the least complexity. My priority was to build a clean and maintainable foundation, demonstrate clear separation between API and UI testing, and document any confirmed defects rather than working around them.
