import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  outputDir: '../test-results/web',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // The site is public and shared, so CI gets one retry. A pass on retry is still reported as "flaky".
  retries: process.env.CI ? 1 : 0,
  workers: 2, // be gentle with a public practice site
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: '../reports/web-html', open: 'never' }],
    ['junit', { outputFile: '../reports/web-junit.xml' }],
  ],
  use: {
    baseURL: process.env.WEB_BASE_URL ?? 'https://automationintesting.online',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /mobile/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /mobile/ },
    // Phone viewport: guest journeys only. The admin menu cannot be opened on a phone (BUG-WEB-05),
    // so admin journeys stay on desktop and mobile.spec.ts tracks that bug.
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, testIgnore: /admin/ },
  ],
});
