# Verified Defect Log — Referral Intake Portal

This document registers the verified functional, logic, and integration discrepancies identified between the live Referral Intake Portal implementation and the product specification.

---

# BUG-001: API accepts malformed email strings on referral creation

- **Severity:** High (Data Corruption Risk)
- **Priority:** High (P1)
- **Component:** Backend Service Router (`POST /api/referrals`)
- **Specification Target:** *"email — required, valid email address."*

## Description

The REST API endpoint fails to validate input syntax strings against a standard email validation pattern. As a result, the service accepts malformed email addresses and successfully persists them in the application's in-memory database.

---

## Steps to Reproduce

1. Authenticate by sending a `POST` request to `/api/auth/login` and obtain a valid JWT.
2. Send an HTTP `POST` request to `/api/referrals` using the Bearer token with the following request body:

```json
{
  "patientName": "Jane Smith",
  "email": "invalid-email-format",
  "dateOfInjury": "2026-01-10"
}
```

3. Observe the HTTP response status code and response payload.

---

## Expected Result

**HTTP Status:** `400 Bad Request`

The API should reject the request and return an informative validation error, for example:

```json
{
  "error": "Invalid email address format"
}
```

---

## Actual Result

**HTTP Status:** `201 Created`

The API accepts the malformed email and creates the referral successfully.

```json
{
  "id": 1,
  "patientName": "Jane Smith",
  "email": "invalid-email-format",
  "dateOfInjury": "2026-01-10",
  "status": "Pending"
}
```

---

## Technical Evidence

**Failed Assertion Spec**

```
tests/api/referrals.spec.ts
Lines: 66–79
```

**Assertion**

```ts
expect(response.status()).toBe(400);
```

**Playwright Runtime Error**

```
Expected: 400
Received: 201
```

**Diagnostic Trace**

```
test-results/api-referrals-Referral-Ser-f1d43--if-email-format-is-invalid-chromium/trace.zip
```

---

# BUG-002: API accepts future "Date of Injury" values

- **Severity:** High (Business Rule Violation)
- **Priority:** High (P1)
- **Component:** Backend Service Router (`POST /api/referrals`)
- **Specification Target:** *"dateOfInjury — required, format YYYY-MM-DD, a real calendar date no later than today."*

## Description

The backend validation layer does not verify whether the submitted `dateOfInjury` occurs after the current server date. Consequently, the application accepts referrals for injuries that have not yet occurred, violating the documented business rules.

---

## Steps to Reproduce

1. Authenticate and obtain a valid Bearer JWT.
2. Send an HTTP `POST` request to `/api/referrals` using the following payload:

```json
{
  "patientName": "Future Patient",
  "email": "future.date@example.com",
  "dateOfInjury": "2050-12-31"
}
```

3. Evaluate the HTTP response status.

---

## Expected Result

**HTTP Status:** `400 Bad Request`

The request should be rejected because the injury date cannot be later than the current date.

---

## Actual Result

**HTTP Status:** `201 Created`

The referral is accepted and stored successfully.

---

## Technical Evidence

**Failed Assertion Spec**

```
tests/api/referrals.spec.ts
Lines: 81–95
```

**Assertion**

```ts
expect(response.status()).toBe(400);
```

**Playwright Runtime Error**

```
Expected: 400
Received: 201
```

**Diagnostic Trace**

```
test-results/api-referrals-Referral-Ser-d4e07--of-injury-is-in-the-future-chromium/trace.zip
```

---

# BUG-003: UI fails to render "Unknown ZIP code" on lookups returning 404

- **Severity:** Medium (UX Regression / Specification Violation)
- **Priority:** Medium (P2)
- **Component:** Client-Side Code Layer (`public/app.js`)
- **Specification Target:** *"If the ZIP code is not recognized by the service, the text Unknown ZIP code is displayed instead."*

## Description

When a user enters a valid 5-digit ZIP code that returns an HTTP `404 Not Found` response from the third-party ZIP lookup service (`api.zippopotam.us`), the UI fails to display the required fallback message.

Instead, the element identified by `data-testid="zip-location"` remains empty, preventing users from understanding that the ZIP code is unrecognized.

---

## Root Cause Analysis (Code Audit)

The ZIP code input listener in `public/app.js` only handles successful responses (`res.ok`). There is no fallback logic for unsuccessful responses or network failures.

```javascript
// public/app.js (Lines 77–87)

$('zip-code').addEventListener('input', async (e) => {
  const zip = e.target.value.trim()

  if (!/^\d{5}$/.test(zip)) return

  const res = await fetch('https://api.zippopotam.us/us/' + zip)

  if (res.ok) {
    const body = await res.json()
    const place = body.places && body.places[0]

    if (place) {
      $('zip-location').textContent =
        place['place name'] + ', ' + place['state abbreviation']
    }
  }

  // Missing fallback for unsuccessful responses (404)
}
```

Because no `else` branch or `catch` block updates the UI, the element remains blank whenever the lookup service returns a non-successful response.

---

## Steps to Reproduce

1. Log into the application using valid credentials.
2. Navigate to the referral intake form.
3. Enter an invalid ZIP code (for example, `00000`) into the **Injury ZIP Code** field.
4. Press **Tab** (or trigger the field blur event).
5. Inspect the element identified by `data-testid="zip-location"`.

---

## Expected Result

The UI displays:

```
Unknown ZIP code
```

---

## Actual Result

The `zip-location` element remains empty.

```
""
```

---

## Technical Evidence

**Failed Assertion Spec**

```
tests/ui/referrals.spec.ts
Lines: 30–41
```

**Assertion**

```ts
await expect(referralPage.zipCodeResult).toContainText('Unknown ZIP code');
```

**Playwright Runtime Error**

```
Error: expect(locator).toContainText(expected) failed

Expected:
"Unknown ZIP code"

Received:
""
```

**Diagnostic Trace**

```
test-results/ui-referrals-UI-Portal-Ref-b9e3b-nized-system-lookup-failure-chromium/trace.zip
```
