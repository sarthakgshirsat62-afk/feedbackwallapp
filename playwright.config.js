// @ts-check
import { defineConfig, devices } from '@playwright/test';

const NODE = 'C:\\Program Files\\nodejs\\node.exe';

export default defineConfig({
  testDir: './tests',

  /* Every test file runs in parallel; individual tests within a file run serially */
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : 2,

  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: 'http://localhost:5173',

    /* Capture screenshot on first failure only */
    screenshot: 'only-on-failure',

    /* Record trace on first retry so you can replay failures */
    trace: 'on-first-retry',

    /* Generous timeout for a local dev server */
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  /* Timeout for each individual test */
  timeout: 30_000,

  /* ------------------------------------------------------------------ */
  /* Start backend then frontend before running any tests.               */
  /* reuseExistingServer: true means Playwright won't restart a server   */
  /* that is already listening — handy when you start them manually.     */
  /* ------------------------------------------------------------------ */
  webServer: [
    {
      // Express backend on :3001
      command: `"${NODE}" server/index.js`,
      url: 'http://localhost:3001/api/feedbacks',
      reuseExistingServer: true,
      timeout: 15_000,
      env: {
        PATH: `C:\\Program Files\\nodejs;${process.env.PATH ?? ''}`,
      },
    },
    {
      // Vite frontend on :5173
      command: `"${NODE}" node_modules/vite/bin/vite.js --config client/vite.config.js`,
      url: 'http://localhost:5173',
      reuseExistingServer: true,
      timeout: 20_000,
      env: {
        PATH: `C:\\Program Files\\nodejs;${process.env.PATH ?? ''}`,
      },
    },
  ],

  projects: [
    {
      /* Primary — Chromium (fastest for local dev) */
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      /* Secondary — Firefox */
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      /* Mobile viewport smoke test */
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
});
