import { defineConfig, devices, type PlaywrightTestOptions, type PlaywrightWorkerOptions } from '@playwright/test';

/**
 * End-to-end checks against the production build (`npm run build` first).
 * Uses the system Chrome; WebGL runs on SwiftShader in headless mode.
 */
const chrome: Partial<PlaywrightTestOptions & PlaywrightWorkerOptions> = {
  channel: 'chrome',
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
};

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 2,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'desktop', use: { ...chrome, viewport: { width: 1440, height: 900 } }, grepInvert: /@reduced|@nowebgl/ },
    { name: 'tablet', use: { ...chrome, viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true }, grepInvert: /@reduced|@nowebgl/ },
    { name: 'mobile', use: { ...chrome, ...devices['Pixel 7'], channel: 'chrome', defaultBrowserType: 'chromium' }, grepInvert: /@reduced|@nowebgl/ },
    {
      name: 'reduced-motion',
      use: { ...chrome, viewport: { width: 1280, height: 800 }, contextOptions: { reducedMotion: 'reduce' } },
      grep: /@reduced/,
    },
    {
      name: 'no-webgl',
      use: { channel: 'chrome', viewport: { width: 1280, height: 800 }, launchOptions: { args: ['--disable-webgl', '--disable-3d-apis'] } },
      grep: /@nowebgl/,
    },
  ],
});
