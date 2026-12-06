import { defineConfig, devices } from '@playwright/test';

// Independent from legacy setup/accounts. Compile the current source, so a stale
// .next production build cannot silently test an older implementation.
const port = Number(process.env.E2E_PORT || 3114);
export default defineConfig({
  testDir: './tests/new-features',
  testMatch: '**/*.spec.js',
  testIgnore: process.env.RUN_KNOWN_REGRESSIONS === '1' ? [] : ['**/*.regression.spec.js'],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60000,
  expect: { timeout: 7000 },
  outputDir: 'test-results/new-features',
  reporter: [['list'], ['json', { outputFile: 'test-results/new-features-report.json' }], ['html', { outputFolder: 'playwright-report/new-features', open: 'never' }]],
  use: {
    ...devices['Desktop Edge'],
    channel: process.env.E2E_BROWSER_CHANNEL || 'msedge',
    baseURL: `http://127.0.0.1:${port}`,
    storageState: { cookies: [], origins: [] },
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
  },
  webServer: {
    command: process.env.E2E_START_COMMAND || `"${process.execPath}" node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 60000,
  },
});
