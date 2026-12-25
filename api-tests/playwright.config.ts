import { defineConfig } from '@playwright/test';
import { env } from './src/env';

export default defineConfig({
  testDir: './tests',
  outputDir: '../test-results/api',
  globalSetup: require.resolve('./src/global-setup'),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // One retry, and only in CI, for network blips on the shared public host. A retry shows as "flaky" in the report.
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 30_000,
  reporter: [
    ['list'],
    ['html', { outputFolder: '../reports/api-html', open: 'never' }],
    ['junit', { outputFile: '../reports/api-junit.xml' }],
  ],
  use: {
    baseURL: env.baseUrl,
    extraHTTPHeaders: { Accept: 'application/json' },
    trace: 'retain-on-failure',
  },
});
