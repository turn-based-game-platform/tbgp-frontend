import { defineConfig, devices } from '@playwright/test';

// The built page in a real browser: Playwright's own Chromium in a pipeline, the installed Edge on a developer's machine.
const inPipeline = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: inPipeline,
  reporter: 'list',
  use: { baseURL: 'http://localhost:5474', ...(inPipeline ? {} : { channel: 'msedge' }) },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: devices['Pixel 7'] },
  ],
  webServer: { command: 'pnpm preview', url: 'http://localhost:5474', reuseExistingServer: false },
});
