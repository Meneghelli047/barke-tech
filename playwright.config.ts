import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  retries: 0,
  use: {
    baseURL: process.env.TEST_BASE_URL || 'http://localhost:3000',
    channel: process.env.BROWSER_CHANNEL || undefined,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
});
