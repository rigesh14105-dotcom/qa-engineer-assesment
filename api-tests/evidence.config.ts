// Records a HAR file and a readable log for the main API bugs into docs/evidence/.
// Runs against the local copy only, because BUG-API-01 is a security probe: npm run evidence:api
import { defineConfig } from '@playwright/test';

process.env.API_BASE_URL ??= 'http://localhost:3001';

export default defineConfig({
  testDir: './evidence',
  outputDir: '../test-results/evidence-api',
  globalSetup: require.resolve('./src/global-setup'),
  workers: 1,
  reporter: 'list',
  use: { baseURL: process.env.API_BASE_URL },
});
