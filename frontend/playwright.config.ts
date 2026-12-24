import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:8011'
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  timeout: 45000,
  reporter: 'list',
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || 'chrome',
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
})
