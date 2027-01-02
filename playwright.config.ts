import fs from 'node:fs';
import path from 'node:path';
import { chromium, defineConfig } from '@playwright/test';

/**
 * Resolve an already-installed Chromium executable from PLAYWRIGHT_BROWSERS_PATH
 * so local runs reuse the D: browser cache without downloading browsers or writing to C:.
 * In CI (where `playwright install chromium` matches the package version), Playwright's
 * default executablePath() exists and is used automatically.
 */
function resolveChromiumExecutablePath(): string | undefined {
  try {
    const defaultExe = chromium.executablePath();
    if (defaultExe && fs.existsSync(defaultExe)) {
      return defaultExe;
    }
  } catch {
    // Fall through to PLAYWRIGHT_BROWSERS_PATH lookup
  }

  const browsersDir = process.env.PLAYWRIGHT_BROWSERS_PATH;
  if (!browsersDir || !fs.existsSync(browsersDir)) return undefined;

  const entries = fs
    .readdirSync(browsersDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith('chromium-'))
    .sort((a, b) => b.name.localeCompare(a.name));

  for (const entry of entries) {
    const candidates =
      process.platform === 'win32'
        ? [
            path.join(browsersDir, entry.name, 'chrome-win64', 'chrome.exe'),
            path.join(browsersDir, entry.name, 'chrome-win', 'chrome.exe'),
          ]
        : [
            path.join(browsersDir, entry.name, 'chrome-linux64', 'chrome'),
            path.join(browsersDir, entry.name, 'chrome-linux', 'chrome'),
            path.join(
              browsersDir,
              entry.name,
              'chrome-mac',
              'Chromium.app',
              'Contents',
              'MacOS',
              'Chromium',
            ),
          ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return undefined;
}

const executablePath = resolveChromiumExecutablePath();
const PORT = Number(process.env.E2E_PORT || 4173);
const BASE_URL = `http://127.0.0.1:${PORT}/onthi-gplx/`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [['list']],
  outputDir: './test-results',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort --base /onthi-gplx/`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [
    {
      name: 'desktop',
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'mobile',
      use: {
        browserName: 'chromium',
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
