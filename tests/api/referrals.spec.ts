import { test, expect, APIRequestContext } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';

test.describe('Referral Service Layer API', () => {
  let apiClient: ApiClient;
  let authContext: APIRequestContext;

  test.beforeAll(async () => {
    // Set up our local API client instance and reuse the authenticated session context
    apiClient = new ApiClient('http://localhost:3000');
    authContext = await apiClient.getAuthenticatedContext();
  });

  test.afterAll(async () => {
    await apiClient.dispose();
  });

  test('should enforce authentication on endpoints', async ({ request }) => {
    const response = await request.get('/api/referrals');
    expect(response.status()).toBe(401);
  });

  test('should retrieve default paginated list of referrals', async () => {
    const response = await authContext.get('/api/referrals');
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('data');
    expect(body).toHaveProperty('total');
    expect(body.page).toBe(1);
    expect(body.limit).toBe(5);
    expect(Array.isArray(body.data)).toBe(true);
  });

  test('should successfully persist a valid referral payload with status Pending', async () => {
    const uniqueEmail = `patient.${Date.now()}@example.com`;
    const response = await authContext.post('/api/referrals', {
      data: {
        patientName: 'John Doe',
        email: uniqueEmail,
        dateOfInjury: '2026-01-10'
      }
    });

    expect(response.status()).toBe(201);
    
    const record = await response.json();
    expect(record.patientName).toBe('John Doe');
    expect(record.email).toBe(uniqueEmail);
    expect(record.status).toBe('Pending');
  });

  test('should reject referral creation if mandatory fields are missing', async () => {
    const response = await authContext.post('/api/referrals', {
      data: {
        email: 'missing.name@example.com',
        dateOfInjury: '2026-01-10'
      }
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body).toHaveProperty('error');
  });

  test('should reject creation if email format is invalid', async () => {
    // TODO: Track fix for BUG-API-001 (Backend accepts invalid email syntax)
    test.fail(true, 'BUG-API-001: Backend lacks validation for malformed emails');

    const response = await authContext.post('/api/referrals', {
      data: {
        patientName: 'Jane Smith',
        email: 'invalid-email-format',
        dateOfInjury: '2026-01-10'
      }
    });

    expect(response.status()).toBe(400);
  });

  test('should reject creation if date of injury is in the future', async () => {
    // TODO: Track fix for BUG-API-002 (Backend accepts future dates)
    test.fail(true, 'BUG-API-002: Backend allows future dateOfInjury values despite spec rules');

    const response = await authContext.post('/api/referrals', {
      data: {
        patientName: 'Future Patient',
        email: 'future.date@example.com',
        dateOfInjury: '2050-12-31'
      }
    });

    expect(response.status()).toBe(400);
  });

  test('should reject duplicate email and date combinations with 409 Conflict', async () => {
    const email = `duplicate.${Date.now()}@example.com`;
    const dateOfInjury = '2026-01-10';

    // Seed the initial baseline record
    const res1 = await authContext.post('/api/referrals', {
      data: { patientName: 'Original Patient', email, dateOfInjury }
    });
    expect(res1.status()).toBe(201);

    // Attempt a duplicate entry to trigger the business constraint
    const res2 = await authContext.post('/api/referrals', {
      data: { patientName: 'Duplicate Patient', email, dateOfInjury }
    });

    expect(res2.status()).toBe(409);
  });
});
