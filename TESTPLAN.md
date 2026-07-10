# QA Automation Test Plan — Referral Intake Portal

This test plan details the automation strategy, coverage boundaries, and prioritization rules for validating the Referral Intake Portal. The main goal is to test the core backend logic, input validation schemas, and client UI workflows.

---

## 1. Test Prioritization & Risk Model

To build a fast, stable feedback loop, tests are grouped into three priority levels based on business risk.

### Priority 1: High Risk (Core Functionality)
* **Authentication & Access Control**: Verifying login credentials, token generation, and secure endpoint restrictions.
* **Data Integrity**: Ensuring that the backend strictly enforces required fields, date formats, and calendar constraints when creating referrals.

### Priority 2: Medium Risk (Business Rules)
* **Duplicate Prevention**: Verifying that the system blocks duplicate submissions (same email and injury date combinations).
* **Pagination & Sorting**: Ensuring the data table limits items to 5 per page by default and sorts them correctly by ID in ascending order.

### Priority 3: Low Risk (UI & Third-Party Integration)
* **Frontend E2E Workflows**: Verifying that successfully created referrals are rendered instantly in the data table.
* **External API Mocking**: Intercepting and mocking calls to `api.zippopotam.us` to test how the UI handles successful lookups and lookup failures offline.

---

## 2. Test Cases & Automation Scope

### 2.1 Backend API Tests

| Case ID | Endpoint / Context | Expected Behavior / Test Objective | Scope |
| :--- | :--- | :--- | :--- |
| API-001 | `POST /api/auth/login` | Returns a 200 OK and JWT token with valid credentials. | Automated |
| API-002 | `POST /api/auth/login` | Returns a 401 Unauthorized with invalid credentials. | Automated |
| API-003 | `/api/referrals` | Returns 401 Unauthorized for requests missing a Bearer token. | Automated |
| API-004 | `POST /api/referrals` | Successfully creates a referral (201 Created) and sets status to 'Pending'. | Automated |
| API-005 | `POST /api/referrals` | Returns 400 Bad Request if required fields are missing. | Automated |
| API-006 | `POST /api/referrals` | Returns 400 Bad Request if the date of injury format is invalid or in the future. | Automated |
| API-007 | `POST /api/referrals` | Returns 409 Conflict if saving a duplicate email and date combination. | Automated |
| API-008 | `GET /api/referrals` | Confirms pagination works (default limit of 5, page 1, sorted by ID). | Automated |

### 2.2 Client UI Tests

| Case ID | Feature / Component | Expected Behavior / Test Objective | Scope |
| :--- | :--- | :--- | :--- |
| UI-001 | Login Form | Successfully authenticates and redirects to the dashboard. Shows error on failure. | Automated |
| UI-002 | Submission Form | Adding a valid referral adds it to the list dynamically. | Automated |
| UI-003 | ZIP Code Lookup | Mocking a 200 API response resolves the ZIP to 'City, ST' on the form. | Automated |
| UI-004 | ZIP Code Lookup | Mocking a 404 API response displays 'Unknown ZIP code' on the form. | Automated |

---

## 3. Environment & Execution Strategy

* **Local Isolation**: All tests interact with the application running locally at `http://localhost:3000`. The database runs in-memory, so tests should run in a clean state.
* **No External Traffic**: To keep tests deterministic and comply with CI limitations, any calls to `https://api.zippopotam.us` are intercepted and mocked locally inside the browser context using Playwright's network routing utilities.
