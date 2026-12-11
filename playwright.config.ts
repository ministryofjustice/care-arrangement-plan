import { defineConfig, devices } from '@playwright/test';

import { dismissedCookieBannerStorageState } from './e2e-tests/fixtures/storage-state';

const allBrowsers = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
];

export default defineConfig({
  testDir: './e2e-tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4, // Run with 1 worker in CI to prevent server overload
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'playwright-results.xml' }],
    ['list'],
  ],
  use: {
    baseURL: 'http://localhost:8001',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Cookie banner now renders on lower environments. Dismiss it by default so
    // journey tests are not blocked by extra buttons and "View cookies" links.
    storageState: dismissedCookieBannerStorageState,
  },
  // CI: Chromium only for stability
  // Local: All browsers
  projects: process.env.CI ? [allBrowsers[0]] : allBrowsers,
  webServer: {
    command: [
      'docker compose up -d dynamodb',
      'DYNAMODB_ENDPOINT=http://localhost:8000 DYNAMODB_ARRANGEMENTS_TABLE_NAME=local-arrangements DYNAMODB_PLANS_TABLE_NAME=local-plans DYNAMODB_PDFS_TABLE_NAME=local-pdfs node scripts/createLocalDynamoTables.js',
      'npm run build',
      'DYNAMODB_ENDPOINT=http://localhost:8000 DYNAMODB_ARRANGEMENTS_TABLE_NAME=local-arrangements DYNAMODB_PLANS_TABLE_NAME=local-plans DYNAMODB_PDFS_TABLE_NAME=local-pdfs ENV_FILE_OPTION="--env-file=.env.test" npm start',
    ].join(' && '),
    url: 'http://localhost:8001/health',
    reuseExistingServer: !process.env.CI,
    timeout: 180000,
  },
});
