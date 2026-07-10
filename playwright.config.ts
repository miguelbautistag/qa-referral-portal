import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Run tests in parallel to speed up execution
  fullyParallel: true,
  
  // Fail the build on CI if test.only is left in the code
  forbidOnly: !!process.env.CI,
  
  // Retry failing tests on CI to handle occasional network or setup flakiness
  retries: process.env.CI ? 2 : 0,
  
  // Limit parallel workers in CI to prevent CPU bottlenecking
  workers: process.env.CI ? 4 : undefined,
  
  reporter: [
    ['html', { open: 'never' }],
    ['list']
  ],

  use: {
    baseURL: 'http://localhost:3000',
    
    // Capture debug assets only on failures to keep artifact sizes small
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    }
  ],
});
