import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

interface QuestionRecord {
  id: number;
  chapterId: number;
  isCritical: boolean;
  question: string;
  options: string[];
  correctIndex: number;
  image?: string;
}

const QUESTIONS_250: QuestionRecord[] = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/questions.json'), 'utf8'),
);
const QUESTIONS_600: QuestionRecord[] = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/questions_600.json'), 'utf8'),
);
const Q250_BY_ID = new Map(QUESTIONS_250.map((q) => [q.id, q]));
const Q600_BY_ID = new Map(QUESTIONS_600.map((q) => [q.id, q]));

const STORAGE_KEY = 'gplx-hang-a-2025-v1';

interface ErrorTracker {
  consoleErrors: string[];
  pageErrors: string[];
  failedResponses: string[];
  failedRequests: string[];
  assertClean: () => void;
}

function attachRuntimeGuards(page: Page): ErrorTracker {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedResponses: string[] = [];
  const failedRequests: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(`${err.name}: ${err.message}`);
  });
  page.on('response', (res) => {
    const url = res.url();
    if (res.status() >= 400) {
      failedResponses.push(`${res.status()} ${url}`);
    } else if (/\/images\/.+\.(png|webp|jpe?g|svg)(\?.*)?$/i.test(url)) {
      const ct = res.headers()['content-type'] || '';
      if (!ct.toLowerCase().startsWith('image/')) {
        failedResponses.push(`bad-content-type(${ct}) ${url}`);
      }
    }
  });
  page.on('requestfailed', (req) => {
    const failureText = req.failure()?.errorText ?? 'unknown';
    // Ignore aborted navigations caused by reload()
    if (failureText.includes('ERR_ABORTED')) return;
    failedRequests.push(`${failureText} ${req.url()}`);
  });

  return {
    consoleErrors,
    pageErrors,
    failedResponses,
    failedRequests,
    assertClean: () => {
      expect(consoleErrors, `Unexpected console.error: ${consoleErrors.join(' | ')}`).toEqual([]);
      expect(pageErrors, `Unexpected pageerror: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(failedResponses, `Unexpected HTTP >= 400 responses: ${failedResponses.join(' | ')}`).toEqual([]);
      expect(failedRequests, `Unexpected failed requests: ${failedRequests.join(' | ')}`).toEqual([]);
    },
  };
}

/**
 * Verify responsive layout invariants on the active screen:
 * 1. No horizontal overflow (scrollWidth <= clientWidth).
 * 2. Header and non-scrollable top-level buttons are not clipped outside the viewport.
 * 3. Sibling buttons inside headers, license bars, tab bars, and sticky footers do not overlap.
 */
async function assertResponsiveLayout(page: Page, label: string) {
  const report = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    const overflow = sw - vw;

    const clipped: string[] = [];
    const overlaps: string[] = [];

    const isInsideHorizontalScroller = (el: Element): boolean => {
      let cur = el.parentElement;
      while (cur && cur !== document.body) {
        const style = window.getComputedStyle(cur);
        if (
          (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
          cur.scrollWidth > cur.clientWidth + 1
        ) {
          return true;
        }
        cur = cur.parentElement;
      }
      return false;
    };

    const visibleRect = (el: Element) => {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        return null;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return null;
      return r;
    };

    // Check visible buttons inside header & main for clipping
    const buttons = Array.from(document.querySelectorAll('header button, main button, [role="dialog"] button'));
    for (const btn of buttons) {
      const r = visibleRect(btn);
      if (!r) continue;
      if (isInsideHorizontalScroller(btn)) continue;
      if (r.left < -2 || r.right > vw + 2) {
        clipped.push(
          `${(btn.textContent || btn.getAttribute('aria-label') || 'button').trim().slice(0, 32)} [left=${r.left.toFixed(1)}, right=${r.right.toFixed(1)}, vw=${vw}]`,
        );
      }
    }

    // Check header vertical clipping and horizontal scroller container bounds
    const headerEl = document.querySelector('header');
    if (headerEl && headerEl.scrollWidth > vw + 2) {
      clipped.push(`header horizontal overflow (${headerEl.scrollWidth} > ${vw})`);
    }
    for (const scroller of Array.from(document.querySelectorAll('.overflow-x-auto'))) {
      const r = visibleRect(scroller);
      if (r && (r.left < -2 || r.right > vw + 2)) {
        clipped.push(`scroller container out of bounds [${r.left.toFixed(1)}, ${r.right.toFixed(1)}]`);
      }
    }

    // Check header, sticky, fixed, nav & license button groups for sibling overlaps
    const groups = Array.from(
      document.querySelectorAll('header, .sticky, .fixed, nav, [data-testid="license-A"]'),
    );
    const checkedContainers = new Set<Element>();
    for (const g of groups) {
      const container = g.matches('[data-testid="license-A"]') ? g.parentElement : g;
      if (!container || checkedContainers.has(container)) continue;
      checkedContainers.add(container);

      const kids = Array.from(container.querySelectorAll('button')).filter((b) => {
        if (isInsideHorizontalScroller(b)) return false;
        return visibleRect(b) !== null;
      });
      for (let i = 0; i < kids.length; i++) {
        const r1 = kids[i].getBoundingClientRect();
        for (let j = i + 1; j < kids.length; j++) {
          const r2 = kids[j].getBoundingClientRect();
          const ix = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left);
          const iy = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top);
          if (ix > 2 && iy > 2) {
            overlaps.push(
              `"${(kids[i].textContent || '').trim().slice(0, 20)}" overlaps "${(kids[j].textContent || '').trim().slice(0, 20)}" (${ix.toFixed(1)}x${iy.toFixed(1)}px)`,
            );
          }
        }
      }
    }

    return { vw, sw, overflow, clipped, overlaps };
  });

  expect(
    report.overflow,
    `[${label}] Horizontal overflow detected: scrollWidth=${report.sw} > clientWidth=${report.vw}`,
  ).toBeLessThanOrEqual(0);
  expect(report.clipped, `[${label}] Clipped buttons: ${report.clipped.join('; ')}`).toEqual([]);
  expect(report.overlaps, `[${label}] Overlapping buttons: ${report.overlaps.join('; ')}`).toEqual([]);
}

/**
 * Scroll through images in <main> and assert every single one loaded cleanly
 * (`complete && naturalWidth > 0`) with zero stuck skeleton placeholders (`.animate-pulse`).
 */
async function assertAllMainImagesLoaded(page: Page, label: string, minExpected = 1) {
  // Scroll incrementally through the document so lazy-loaded images enter the viewport
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.75));
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 80));
    window.scrollTo(0, 0);
  });

  await expect
    .poll(
      async () => {
        return page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll('main img'));
          const broken = imgs
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.getAttribute('src') || 'no-src');
          const hidden = imgs
            .filter((img) => window.getComputedStyle(img).opacity === '0')
            .map((img) => img.getAttribute('src') || 'no-src');
          const stuckSkeletons = document.querySelectorAll('main .animate-pulse').length;
          return { total: imgs.length, broken, hidden, stuckSkeletons };
        });
      },
      { timeout: 15_000, message: `[${label}] Waiting for all images and skeletons to settle` },
    )
    .toEqual({
      total: expect.any(Number),
      broken: [],
      hidden: [],
      stuckSkeletons: 0,
    });

  const imgCount = await page.locator('main img').count();
  expect(imgCount, `[${label}] Expected at least ${minExpected} images in <main>`).toBeGreaterThanOrEqual(
    minExpected,
  );
}

/**
 * Click the Nth answer option button (0-indexed) inside QuestionRunner.
 */
async function clickRunnerOption(page: Page, optionIndex: number) {
  const badgeNumber = String(optionIndex + 1);
  // Each answer button starts with a <span> badge containing "1", "2", "3", or "4"
  const optionButtons = page.locator('main .lg\\:col-span-8 .mt-4.flex.flex-col > button');
  await expect(optionButtons.nth(optionIndex)).toBeVisible();
  await expect(optionButtons.nth(optionIndex).locator('span').first()).toHaveText(badgeNumber);
  await optionButtons.nth(optionIndex).click();
}

/**
 * Extract the active question's dataset ID in Study/Exam mode.
 * Exam header shows `Câu 1 (#14)` -> returns 14.
 * Study header shows `Câu 1 (1/250)` -> returns 1.
 */
async function getCurrentQuestionId(page: Page): Promise<number> {
  const badgeText = await page
    .locator('main .lg\\:col-span-8 span')
    .filter({ hasText: /^Câu\s+\d+/ })
    .first()
    .innerText();
  const examMatch = badgeText.match(/\(#(\d+)\)/);
  if (examMatch) return Number(examMatch[1]);
  const studyMatch = badgeText.match(/^Câu\s+(\d+)/);
  if (studyMatch) return Number(studyMatch[1]);
  throw new Error(`Could not parse question ID from badge: ${badgeText}`);
}

test.describe('onthi-gplx production E2E audit', () => {
  let tracker: ErrorTracker;

  test.beforeEach(async ({ page }) => {
    tracker = attachRuntimeGuards(page);
    await page.goto('./');
    await page.evaluate((key) => window.localStorage.removeItem(key), STORAGE_KEY);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('250 câu hỏi');
  });

  test.afterEach(async () => {
    tracker.assertClean();
  });

  test('Mode switching (moto250 vs oto600), isolated progress, and repaired oto600 questions', async ({
    page,
  }) => {
    await assertResponsiveLayout(page, 'Dashboard moto250');

    // Default is Hạng A (moto250)
    await expect(page.getByText('250 câu hỏi Ôn thi lý thuyết GPLX')).toBeVisible();
    await expect(page.getByText('Điểm liệt: 0/20 câu đạt')).toBeVisible();

    // Switch to Hạng B (oto600)
    await page.getByTestId('license-B').click();
    await expect(page.getByText('600 câu hỏi Ôn thi lý thuyết GPLX')).toBeVisible();
    await expect(page.getByText('Điểm liệt: 0/60 câu đạt')).toBeVisible();
    await expect(page.getByText('30 câu / 20p')).toBeVisible();
    await assertResponsiveLayout(page, 'Dashboard oto600');

    // Open Study -> All 600 questions and inspect repaired questions (#301, #302, #352, #362, #475)
    await page.getByRole('button', { name: /Học tập/ }).click();
    await expect(page.getByText('Học theo chủ đề • Hạng B')).toBeVisible();
    await assertResponsiveLayout(page, 'Study Topics oto600');

    await page.getByRole('button', { name: /Ôn toàn bộ 600 câu/ }).click();

    // Verify Q301 (split into 4 options), Q302 (4 options, correctIndex=3), Q352 (3 options), Q362 & Q475 (images restored)
    const searchInput = page.getByPlaceholder('Tìm số câu hoặc từ khóa...');
    for (const [qid, expectedOpts] of [
      [301, 4],
      [302, 4],
      [352, 3],
      [362, 2],
      [475, 2],
    ] as const) {
      await searchInput.fill(String(qid));
      await page.getByRole('button', { name: String(qid), exact: true }).first().click();
      expect(await getCurrentQuestionId(page)).toBe(qid);
      const optCount = await page.locator('main .lg\\:col-span-8 .mt-4.flex.flex-col > button').count();
      expect(optCount, `oto600#${qid} should have ${expectedOpts} options`).toBe(expectedOpts);
      await assertAllMainImagesLoaded(page, `oto600#${qid}`);
    }

    // Answer Q302 correctly in oto600 (option index 3: "Biển 1 và biển 2.") and verify Lightbox zoom modal
    await searchInput.fill('302');
    await page.getByRole('button', { name: '302', exact: true }).first().click();
    await page.locator('main img').first().click();
    const lightbox = page.getByRole('dialog', { name: 'Phóng to hình ảnh minh họa' });
    await expect(lightbox).toBeVisible();
    await assertResponsiveLayout(page, 'Image Lightbox');
    await lightbox.getByRole('button', { name: /Đóng/ }).click();
    await expect(lightbox).toHaveCount(0);

    await clickRunnerOption(page, 3);
    await expect(page.getByText('Giải thích chi tiết')).toBeVisible();
    await assertResponsiveLayout(page, 'Study Runner oto600');

    // Return to Dashboard -> verify 1/600 answered in oto600, then switch to Hạng A -> still 0/250
    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await expect(page.getByText('1 đúng')).toBeVisible();

    await page.getByTestId('license-A').click();
    await expect(page.getByText('0 đúng')).toBeVisible();
    await expect(page.getByText('250 còn lại')).toBeVisible();

    // Switch back to Hạng B -> oto600 progress still preserved
    await page.getByTestId('license-B').click();
    await expect(page.getByText('1 đúng')).toBeVisible();
  });

  test('Full mock exam flow: timer tick, pass scoring, fail-by-điểm-liệt scoring, and answer review', async ({
    page,
  }) => {
    // --- 1. PASS FLOW on Hạng A (moto250) Đề số 1 ---
    await page.getByRole('button', { name: /Thi thử/ }).click();
    await assertResponsiveLayout(page, 'Exam Hub moto250');

    await page.getByRole('button', { name: /Đề số 1\b/ }).click();
    await expect(page.getByText('Hạng A • Đề số 1')).toBeVisible();
    await assertResponsiveLayout(page, 'Active Exam moto250');

    // Confirm monotonic countdown timer ticks down
    const timerLocator = page.locator('main .tabular-nums').filter({ hasText: /^\d{2}:\d{2}$/ }).first();
    const initialTimer = await timerLocator.innerText();
    await page.waitForTimeout(1250);
    const tickedTimer = await timerLocator.innerText();
    expect(tickedTimer).not.toBe(initialTimer);

    // Solve all 25 questions correctly
    for (let i = 0; i < 25; i++) {
      const qid = await getCurrentQuestionId(page);
      const q = Q250_BY_ID.get(qid);
      expect(q, `moto250#${qid} must exist`).toBeDefined();
      await clickRunnerOption(page, q!.correctIndex);
      if (i < 24) {
        await page.getByRole('button', { name: 'Câu tiếp' }).click();
      }
    }

    await page.getByRole('button', { name: 'Nộp bài' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Nộp bài ngay' }).click();

    await expect(page.getByTestId('exam-verdict')).toHaveText('ĐẠT KỲ THI SÁT HẠCH');
    await expect(page.getByText('Đúng 25/25 câu')).toBeVisible();
    await assertResponsiveLayout(page, 'Exam Pass Result');

    // Toggle "Chỉ xem câu sai / chưa làm" -> shows empty congratulation state
    await page.getByLabel(/Chỉ xem câu sai/).check();
    await expect(page.getByText(/Chúc mừng! Bạn đã làm đúng toàn bộ 25\/25/)).toBeVisible();
    await page.getByLabel(/Chỉ xem câu sai/).uncheck();
    await expect(page.getByText('Giải thích chi tiết')).toBeVisible();

    // --- 2. FAIL-BY-ĐIỂM-LIỆT FLOW on Hạng A Đề số 2 (24/25 right, 1 critical wrong) ---
    await page.getByRole('button', { name: 'Chọn đề khác' }).click();
    await page.getByRole('button', { name: /Đề số 2\b/ }).click();

    let failedCriticalOnce = false;
    for (let i = 0; i < 25; i++) {
      const qid = await getCurrentQuestionId(page);
      const q = Q250_BY_ID.get(qid)!;
      if (q.isCritical && !failedCriticalOnce) {
        const wrongIdx = (q.correctIndex + 1) % q.options.length;
        await clickRunnerOption(page, wrongIdx);
        failedCriticalOnce = true;
      } else {
        await clickRunnerOption(page, q.correctIndex);
      }
      if (i < 24) {
        await page.getByRole('button', { name: 'Câu tiếp' }).click();
      }
    }
    expect(failedCriticalOnce).toBe(true);

    await page.getByRole('button', { name: 'Nộp bài' }).click();
    await page.getByRole('button', { name: 'Nộp bài ngay' }).click();

    await expect(page.getByTestId('exam-verdict')).toContainText('KHÔNG ĐẠT');
    await expect(page.getByTestId('exam-verdict')).toContainText('SAI CÂU ĐIỂM LIỆT');
    await expect(page.getByText('Đúng 24/25 câu')).toBeVisible();

    // Filter only wrong questions -> exactly 1 critical question shown in review mode
    await page.getByLabel(/Chỉ xem câu sai/).check();
    await expect(page.getByText('CÂU ĐIỂM LIỆT', { exact: true })).toBeVisible();
    await expect(page.getByText('Giải thích chi tiết')).toBeVisible();

    // Verify Analytics records both exams and "Xem lại bài thi" works
    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await page.getByRole('button', { name: /Kết quả & Thống kê/ }).click();
    await expect(page.getByText('Lịch sử các lần thi thử Hạng A (2)')).toBeVisible();
    await assertResponsiveLayout(page, 'Analytics View');
    await page.getByRole('button', { name: 'Xem lại bài thi' }).first().click();
    await expect(page.getByTestId('exam-verdict')).toContainText('KHÔNG ĐẠT');

    // --- 3. FAIL-BY-ĐIỂM-LIỆT FLOW on Hạng B (oto600) Đề số 1 (29/30 right, 1 critical wrong) ---
    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await page.getByTestId('license-B').click();
    await page.getByRole('button', { name: /Thi thử/ }).click();
    await page.getByRole('button', { name: /Đề số 1\b/ }).click();
    await expect(page.getByText('Hạng B • Đề số 1')).toBeVisible();

    let failedOtoCrit = false;
    for (let i = 0; i < 30; i++) {
      const qid = await getCurrentQuestionId(page);
      const q = Q600_BY_ID.get(qid)!;
      if (q.isCritical && !failedOtoCrit) {
        await clickRunnerOption(page, (q.correctIndex + 1) % q.options.length);
        failedOtoCrit = true;
      } else {
        await clickRunnerOption(page, q.correctIndex);
      }
      if (i < 29) {
        await page.getByRole('button', { name: 'Câu tiếp' }).click();
      }
    }
    expect(failedOtoCrit).toBe(true);
    await page.getByRole('button', { name: 'Nộp bài' }).click();
    await page.getByRole('button', { name: 'Nộp bài ngay' }).click();
    await expect(page.getByTestId('exam-verdict')).toContainText('SAI CÂU ĐIỂM LIỆT');
    await expect(page.getByText('Đúng 29/30 câu')).toBeVisible();
  });

  test('Progress sync, reload persistence, reset flow, and corrupted localStorage resilience', async ({
    page,
  }) => {
    // 1. Answer Q1 wrongly, bookmark Q1, answer Q2 correctly in Study mode
    await page.getByRole('button', { name: /Học tập/ }).click();
    await page.getByRole('button', { name: /Ôn toàn bộ 250 câu/ }).click();

    const q1 = Q250_BY_ID.get(1)!;
    const q1Wrong = (q1.correctIndex + 1) % q1.options.length;
    await clickRunnerOption(page, q1Wrong);
    await page.locator('button[title="Đánh dấu câu hỏi (Phím B)"]').click();
    await expect(page.getByRole('button', { name: 'Đã đánh dấu', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Câu tiếp' }).click();
    const q2 = Q250_BY_ID.get(2)!;
    await clickRunnerOption(page, q2.correctIndex);

    // Return to Dashboard and verify live counters
    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await expect(page.getByTestId('current-wrong-badge')).toHaveText('1');
    await expect(page.getByText('1 đúng')).toBeVisible();
    await expect(page.getByText('1 sai')).toBeVisible();

    // Reload and confirm full persistence
    await page.reload();
    await expect(page.getByTestId('current-wrong-badge')).toHaveText('1');
    await expect(page.getByText('1 đúng')).toBeVisible();
    await expect(page.getByText('1 sai')).toBeVisible();

    // Fix Q1 inside "Đang sai" -> badge disappears on Dashboard
    await page.getByRole('button', { name: /Đang sai/ }).click();
    await assertResponsiveLayout(page, 'Review Current Wrong');
    await page.getByTestId('reload-question-btn').click();
    await clickRunnerOption(page, q1.correctIndex);
    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await expect(page.getByTestId('current-wrong-badge')).toHaveCount(0);
    await expect(page.getByText('2 đúng')).toBeVisible();

    // Verify "Hay sai" still lists Q1 until explicitly dismissed
    await page.getByRole('button', { name: /Hay sai/ }).click();
    await expect(page.getByTestId('dismiss-wrong-count-btn')).toBeVisible();
    await page.getByTestId('dismiss-wrong-count-btn').click();
    await expect(page.getByText('Chưa ghi nhận câu hỏi nào bị làm sai')).toBeVisible();

    // Reset progress flow via SettingsModal
    await page.getByRole('button', { name: 'Cài đặt và Sao lưu' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await assertResponsiveLayout(page, 'Settings Modal');
    await page.getByRole('button', { name: /Đặt lại toàn bộ tiến độ/ }).click();
    await page.getByRole('button', { name: 'Xóa tiến độ' }).click();
    await expect(page.getByText('Đã đặt lại toàn bộ tiến độ học và lịch sử thi thử.')).toBeVisible();
    await page.getByRole('button', { name: 'Đóng cài đặt' }).click();

    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await page.reload();
    await expect(page.getByText('0 đúng')).toBeVisible();
    await expect(page.getByText('250 còn lại')).toBeVisible();

    // Verify Light/Dark theme toggle persists across reload
    await page.getByTestId('theme-toggle').click();
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      false,
    );
    await page.reload();
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      false,
    );
    await page.getByTestId('theme-toggle').click();
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      true,
    );

    // Resilience against malformed/corrupted localStorage payloads
    const corruptPayloads = [
      '{not-valid-json!!!',
      'null',
      '"raw-string"',
      '[1,2,3]',
      JSON.stringify({
        version: 2,
        state: {
          answers: null,
          wrongCounts: 'corrupted',
          bookmarks: 'not-array',
          answers600: 123,
          wrongCounts600: null,
          bookmarks600: [null, 'x', 9999],
          examHistory: 'broken-history',
          settings: {
            licenseClass: 'INVALID_CLASS',
            theme: 42,
            cheatSheetFontScale: 'NaN',
          },
        },
      }),
      JSON.stringify({
        version: 2,
        state: null,
      }),
    ];

    for (const payload of corruptPayloads) {
      await page.evaluate(
        ([key, val]) => window.localStorage.setItem(key, val),
        [STORAGE_KEY, payload] as const,
      );
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toContainText('250 câu hỏi');
      await expect(page.getByText('Ứng dụng gặp sự cố hiển thị')).toHaveCount(0);
    }
  });

  test('Practical sa hình (A1/A/B1 & 11 car exercises), CheatSheet, and Signs Library images & skeletons', async ({
    page,
  }) => {
    // --- 1. PRACTICAL DATA: Moto (A1, A, B1) ---
    for (const [cls, expectedDim] of [
      ['A1', '2,3 m'],
      ['A', '3,0 m'],
      ['B1', '3,5 m'],
    ] as const) {
      await page.getByTestId(`license-${cls}`).click();
      await page.getByRole('button', { name: /Sa hình/ }).click();
      await expect(page.getByText(expectedDim).first()).toBeVisible();
      for (const tabIdx of [1, 2, 3, 4]) {
        await page.getByRole('button', { name: `Bài ${tabIdx}`, exact: true }).click();
        const svgBox = await page.locator('main svg').first().boundingBox();
        expect(svgBox && svgBox.width > 100 && svgBox.height > 60, `Moto ${cls} Bài ${tabIdx} SVG visible`).toBe(
          true,
        );
      }
      if (cls === 'A') {
        await assertResponsiveLayout(page, 'Practical Moto A');
      }
      await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    }

    // --- 2. PRACTICAL DATA: Auto (Hạng B -> all 11 car sa hình exercises) ---
    await page.getByTestId('license-B').click();
    await page.getByRole('button', { name: /Sa hình/ }).click();
    await expect(
      page.getByRole('heading', { level: 2, name: /11 Bài thi Sa hình Ô tô/ }),
    ).toBeVisible();
    await assertResponsiveLayout(page, 'Practical Auto B');

    for (let id = 1; id <= 11; id++) {
      await page.getByRole('button', { name: new RegExp(`^${id}\\.\\s+`) }).click();
      await expect(page.getByRole('heading', { level: 3, name: new RegExp(`^Bài ${id}:`) })).toBeVisible();
      const svgBox = await page.locator('main svg').first().boundingBox();
      expect(svgBox && svgBox.width > 100 && svgBox.height > 60, `Auto Bài ${id} SVG visible`).toBe(true);
    }

    // --- 3. CHEATSHEET VIEW: OTO600 + MOTO250 + all 12 images loaded & skeletons cleared ---
    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await page.getByRole('button', { name: /Tổng hợp kiến thức/ }).click();
    await expect(page.getByText('GHI NHỚ NHANH 600 CÂU')).toBeVisible();
    await expect(page.getByText('Bộ mẹo trọng tâm riêng cho 600 câu hỏi Ô tô')).toBeVisible();
    await assertAllMainImagesLoaded(page, 'CheatSheet oto600', 12);
    await assertResponsiveLayout(page, 'CheatSheet oto600');

    // Test font-size bar (+15%, reset)
    await page.getByRole('button', { name: 'Phóng to cỡ chữ' }).click();
    await expect(page.getByRole('button', { name: 'Cỡ Lớn 115%' })).toBeVisible();
    await page.getByRole('button', { name: 'Cỡ Lớn 115%' }).click();
    await expect(page.getByRole('button', { name: 'Cỡ Mặc định' })).toBeVisible();

    // Also verify CheatSheet in moto250 mode
    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await page.getByTestId('license-A').click();
    await page.getByRole('button', { name: /Tổng hợp kiến thức/ }).click();
    await expect(page.getByText('GHI NHỚ NHANH 250 CÂU')).toBeVisible();
    await assertAllMainImagesLoaded(page, 'CheatSheet moto250', 12);
    await assertResponsiveLayout(page, 'CheatSheet moto250');

    // Switch back to Hạng B for oto600 cross-bank sign jump verification below
    await page.getByRole('button', { name: 'Về Trang chủ' }).click();
    await page.getByTestId('license-B').click();

    // --- 4. SIGNS LIBRARY VIEW: all 7 group tabs, Vietnamese search, all images loaded & cross-bank jump ---
    await page.getByRole('button', { name: /Thư viện biển báo/ }).click();
    await assertResponsiveLayout(page, 'Signs Library');

    // Verify all 95 images in "Tất cả" load cleanly with zero stuck skeletons
    await assertAllMainImagesLoaded(page, 'Signs Library ALL', 95);

    // Cycle through sign group tabs
    for (const tabName of [
      'Biển báo cấm',
      'Biển báo nguy hiểm',
      'Biển hiệu lệnh',
      'Biển chỉ dẫn',
      'Biển phụ',
      'Vạch kẻ đường',
      'Tất cả',
    ]) {
      await page.getByRole('button', { name: new RegExp(`^${tabName}`) }).click();
      expect(await page.locator('main img').count()).toBeGreaterThan(0);
    }

    // Diacritic-free Vietnamese search + modal image + cross-bank jump in oto600 mode
    const signSearch = page.getByPlaceholder(/Tìm mã biển/);
    await signSearch.fill('cam xe mo to');
    await page.getByRole('button', { name: /Biển số P\.104/ }).click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await expect
      .poll(() =>
        modal.locator('img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
      )
      .toBe(true);
    // Click related question button (in oto600 mode, P.104 includes Câu 306 mapped from moto250#129!)
    const q306Btn = modal.getByRole('button', { name: /Câu 306\b/ });
    await expect(q306Btn).toBeVisible();
    await q306Btn.click();
    expect(await getCurrentQuestionId(page)).toBe(306);
    await assertAllMainImagesLoaded(page, 'Study jumped from P.104 to oto600#306', 1);
  });
});
