import { test, expect } from '@playwright/test';

test.describe('Authentication Service Layer', () => {

  test('should return a valid JWT token given correct credentials', async ({ request }) => {
    const response = await request.post('/api/auth/login', {
      data: {
        username: 'admin',
        password: 'Pacific123!'
      }
    });

    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('token');
    expect(typeof body.token).toBe('string');
  });

  test('should reject authentication given invalid credentials', async ({ request }) => {
    const response = await request.post('/api/auth/login', {
      data: {
        username: 'wrongUser',
        password: 'badPassword'
      }
    });

    expect(response.status()).toBe(401);
  });
});
