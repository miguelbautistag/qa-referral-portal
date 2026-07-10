import { test, expect } from '@playwright/test';
import { LoginPage } from '../../page-objects/LoginPage';

test.describe('UI Portal Authentication', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  test('should successfully authenticate and route to the dashboard', async ({ page }) => {
    await loginPage.submitCredentials('admin', 'Pacific123!');
    
    // Verify successful routing by checking if the dashboard's filter dropdown appears
    const statusFilter = page.getByTestId('status-filter');
    await expect(statusFilter).toBeVisible();
  });

  test('should present a clear error notification given invalid credentials', async () => {
    await loginPage.submitCredentials('wrongUser', 'badPassword');
    
    // Validate that the error message shows up and renders the correct message
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Invalid credentials');
  });
});
