# AUTO_UPGRADE_PLAN — `onthi-gplx`

Branch: `agy-auto-upgrade`
Audit Date: 2026-12-28

## P0 — Critical Bugs & Data Loss Prevention
1. **Accidental Data Loss on "Thoát bài thi" (`src/views/ExamView.tsx`)**:
   - Clicking `Thoát bài thi` during an active timed exam immediately navigated back to the hub (`setStage('hub')`), discarding all entered answers with zero confirmation.
   - **Fix**: Show an accessible in-app exit confirmation modal (`role="dialog"`) whenever at least 1 question has been answered (with Escape-to-cancel), while allowing instant exit if 0 questions were answered.
2. **Stale Modal State on Reopen (`src/components/SettingsModal.tsx`)**:
   - `confirmReset` and `statusMsg` persisted across modal close/reopen cycles, leaving an armed delete confirmation or old status message visible next time Settings opened.
   - **Fix**: Reset `confirmReset` and `statusMsg` when `open` changes.

## P1 — UX, Search & Accessibility
1. **Vietnamese Diacritic-Insensitive Search (`src/utils/vietnamese.ts`, `src/views/StudyView.tsx`, `src/views/SignsLibraryView.tsx`)**:
   - Searching without Vietnamese tone marks (e.g., `"cam re"`, `"duong sat"`, `"toc do"`, `"nguoi di bo"`) returned 0 results because search used raw `.toLowerCase()`.
   - **Fix**: Implement `normalizeVietnamese()` (handling `đ/Đ → d` and NFD combining marks) and apply it to both Study question search and Traffic Signs Library search.
2. **Signs Library Empty-State Recovery & Icon Button `aria-label`s (`src/views/SignsLibraryView.tsx`, `src/components/TopNav.tsx`, `src/components/SettingsModal.tsx`)**:
   - Add a one-click `"Xóa bộ lọc"` reset button in `SignsLibraryView`'s empty search state and explicit `aria-label` attributes on icon-only controls (`Close`, `Clear search`, `Settings`, `Analytics`).

## P2 — High-Impact Upgrades & Tests
1. **Automated Unit Tests (`tests/vietnameseSearch.test.mjs`)**:
   - Test `normalizeVietnamese()` and `matchesVietnameseQuery()` across Vietnamese diacritics, `đ/Đ`, sign codes (`P.102`, `W.208`), and multi-token queries against real `signs.json` and `questions.json` datasets.
