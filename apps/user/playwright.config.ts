import { defineConfig, devices } from '@playwright/test';

// The app's image in the three engines people browse with, on a desktop's and a phone's screen: Playwright's own builds
// of them in a pipeline, a job to an engine; on a developer's machine the installed Edge, which is Chromium. SITE_URL
// names an app served already (a platform's release through its edge); without it the tests serve the local image.
const inPipeline = Boolean(process.env['CI']);
const chromium = inPipeline ? {} : { channel: 'msedge' };
const served = process.env['SITE_URL'];

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: inPipeline,
  reporter: inPipeline ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: served ?? 'http://localhost:5474', trace: 'retain-on-failure' },
  ...(served ? {} : { globalSetup: './e2e/serve.ts' }),
  projects: [
    { name: 'chromium desktop', use: { ...devices['Desktop Chrome'], ...chromium } },
    { name: 'chromium phone', use: { ...devices['Pixel 7'], ...chromium } },
    ...(inPipeline
      ? [
          { name: 'firefox desktop', use: devices['Desktop Firefox'] },
          { name: 'webkit desktop', use: devices['Desktop Safari'] },
          { name: 'webkit phone', use: devices['iPhone 15'] },
        ]
      : []),
  ],
});
