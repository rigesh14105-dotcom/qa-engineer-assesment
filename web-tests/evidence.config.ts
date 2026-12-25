// Records a HAR file, the browser console and a screenshot for each web bug into docs/evidence/.
// Run it against the live site: npm run evidence:web
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './evidence',
  outputDir: '../test-results/evidence-web',
  workers: 1,
  timeout: 90_000,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.WEB_BASE_URL ?? 'https://automationintesting.online',
  },
});
