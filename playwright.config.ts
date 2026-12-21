import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { PORTS } from './features/steps/ports.ts';

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'features/steps/**/*.ts',
  outputDir: '.features-gen',
  missingSteps: 'fail-on-gen',
  matchKeywords: true,
});

const serve = (direction: 'ltr' | 'rtl') => ({
  command: `bun scripts/serve.ts --root .test-site/${direction} --port ${PORTS[direction]}`,
  url: `http://127.0.0.1:${PORTS[direction]}/`,
  reuseExistingServer: false,
});

export default defineConfig({
  testDir,
  forbidOnly: true,
  retries: 0,
  reporter: 'list',
  fullyParallel: true,
  webServer: [serve('ltr'), serve('rtl')],
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'], grepInvert: /@firefox-only/ },
    { name: 'firefox', use: devices['Desktop Firefox'], grepInvert: /@chromium-only/ },
    { name: 'webkit', use: devices['Desktop Safari'], grepInvert: /@chromium-only|@firefox-only/ },
  ],
});
