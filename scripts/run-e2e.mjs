#!/usr/bin/env node
/**
 * Production E2E runner:
 * 1. Builds production bundle (`npm run build`) unless --skip-build is passed.
 * 2. Routes TEMP/TMP to a repo-local directory (avoids writing temp files to C: on Windows)
 *    and cleans it up on exit.
 * 3. Runs Playwright E2E suite against `vite preview --base /onthi-gplx/`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const skipBuild = args.includes('--skip-build');
const pwArgs = args.filter((a) => a !== '--skip-build');

const localTmp = path.join(ROOT, 'test-results', '.tmp');
fs.mkdirSync(localTmp, { recursive: true });

const env = {
  ...process.env,
  TEMP: localTmp,
  TMP: localTmp,
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: '1',
};

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

let exitCode = 0;

try {
  if (!skipBuild) {
    console.log('[E2E] Building production bundle (npm run build)...');
    const buildRes = spawnSync(npmCmd, ['run', 'build'], {
      cwd: ROOT,
      env,
      stdio: 'inherit',
      shell: isWin,
    });
    if (buildRes.status !== 0) {
      exitCode = buildRes.status ?? 1;
      process.exit(exitCode);
    }
  }

  console.log('[E2E] Running Playwright tests against vite preview (/onthi-gplx/)...');
  const pwRes = spawnSync(npxCmd, ['playwright', 'test', ...pwArgs], {
    cwd: ROOT,
    env,
    stdio: 'inherit',
    shell: isWin,
  });
  exitCode = pwRes.status ?? 1;
} finally {
  fs.rmSync(localTmp, { recursive: true, force: true });
}

process.exit(exitCode);
