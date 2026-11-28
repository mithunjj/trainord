import { defineConfig, devices } from '@playwright/test';

// Smoke tests run against the production preview (wrangler/workerd, local D1).
// Run `pnpm build` and `pnpm db:migrate:local` first.
// Uses the installed Edge by default; in CI run `npx playwright install chromium` and set PW_CHANNEL=chromium.
const channel = process.env.PW_CHANNEL ?? 'msedge';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel } },
  ],
  webServer: {
    command: 'pnpm preview --port 4321',
    url: 'http://localhost:4321/',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
