/* global process */
import { defineConfig, devices } from '@playwright/test';

// Автотести форми RSVP. Запуск: npm test
// Перший раз на компʼютері: npx playwright install chromium
// Тести НЕ надсилають справжніх відповідей у Google Form: запит перехоплюється й перевіряється.
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173/wedding_website/',
    // Конверт відкривається швидше, якщо анімації зменшені
    reducedMotion: 'reduce',
    trace: 'off',
    // Можна вказати свій Chromium: PW_CHROMIUM_PATH=/path/to/chrome npm test
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173/wedding_website/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
