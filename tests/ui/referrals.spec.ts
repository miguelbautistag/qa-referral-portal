import { test, expect } from '@playwright/test';
import { LoginPage } from '../../page-objects/LoginPage';
import { ReferralPage } from '../../page-objects/ReferralPage';

test.describe('UI Portal Referral Dashboard & Workflows', () => {
  let referralPage: ReferralPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.submitCredentials('admin', 'Pacific123!');
    
    referralPage = new ReferralPage(page);
  });

  test('should resolve valid 5-digit zip code to location details using intercepted route', async () => {
    const zipCode = '94043';
    const mockLocation = { city: 'Mountain View', state: 'CA' };

    // Intercept the external service call to isolate our test from third-party network flakiness
    await referralPage.mockZipCodeLookup(zipCode, mockLocation);

    await referralPage.fillZipCode(zipCode);

    // Verify the client-side UI formats and maps the response payload onto the view layer
    await expect(referralPage.zipCodeResult).toBeVisible();
    await expect(referralPage.zipCodeResult).toContainText('Mountain View, CA');
  });

  test('should display "Unknown ZIP code" on recognized system lookup failure', async () => {
    // Tracks Defect ID: BUG-UI-001 (UI fails to render user-friendly message on API 404 error)
    test.fail(true, 'BUG-UI-001: UI does not render "Unknown ZIP code" when third-party API returns 404');

    const invalidZip = '00000';

    // Stub the network request with a clean 404 simulation boundary condition
    await referralPage.mockZipCodeLookup(invalidZip, null);

    await referralPage.fillZipCode(invalidZip);

    // Validate that the system gracefully handles the contract failure for the end-user
    await expect(referralPage.zipCodeResult).toBeVisible();
    await expect(referralPage.zipCodeResult).toContainText('Unknown ZIP code');
  });
});
