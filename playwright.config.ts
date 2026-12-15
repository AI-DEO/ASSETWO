import { defineConfig, devices } from '@playwright/test';

// Tests de bout en bout sur le site construit (npm run build puis vite preview).
// Formats imposés par CLAUDE.md : téléphone (390 px) et bureau (1280 px), plus l'iPhone SE (375 × 667)
// pour le parcours candidat complet.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173/',
    trace: 'off',
  },
  projects: [
    {
      // Critère d'acceptation docs/02 : les 3 tests passés sur un iPhone SE (375 × 667).
      name: 'iphone-se',
      testMatch: /parcours-.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 375, height: 667 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'mobile',
      testIgnore: /parcours-.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'bureau',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
