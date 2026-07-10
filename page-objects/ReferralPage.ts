import { Page, Locator } from '@playwright/test';

export class ReferralPage {
  readonly page: Page;
  readonly referralRows: Locator;
  readonly zipCodeInput: Locator;
  readonly zipCodeResult: Locator;
  readonly statusDropdown: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Mapped directly to the test attributes found in index.html and app.js
    this.referralRows = page.getByTestId('referral-row');
    this.zipCodeInput = page.getByTestId('zip-code');
    this.zipCodeResult = page.getByTestId('zip-location');
    this.statusDropdown = page.getByTestId('status-filter');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/');
  }

  // Intercepts the Zippopotam lookup API to prevent real network calls during runs
  async mockZipCodeLookup(zip: string, responseData: { city: string; state: string } | null): Promise<void> {
    await this.page.route(`https://api.zippopotam.us/us/${zip}`, async (route) => {
      // Return a standard 404 block to test error boundaries
      if (!responseData) {
        await route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify({})
        });
        return;
      }

      const mockPayload = {
        'post code': zip,
        country: 'United States',
        'country abbreviation': 'US',
        places: [
          {
            'place name': responseData.city,
            longitude: '-122.0',
            state: responseData.state,
            'state abbreviation': responseData.state,
            latitude: '37.0'
          }
        ]
      };

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockPayload)
      });
    });
  }

  async fillZipCode(zip: string): Promise<void> {
    await this.zipCodeInput.fill(zip);
    // Pressing Tab triggers the frontend change/blur event listener naturally
    await this.zipCodeInput.press('Tab');
  }

  async applyStatusFilter(status: 'Pending' | 'Approved' | 'Closed'): Promise<void> {
    await this.statusDropdown.selectOption({ label: status });
  }
}
