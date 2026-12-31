import { useEffect, useState } from 'react';
import type { AppView, ExamResult, StudyLaunchFilter } from './types';
import { useActiveBank, useAppStore } from './store/useAppStore';
import { TopNav } from './components/TopNav';
import { SettingsModal } from './components/SettingsModal';
import { DashboardView } from './views/DashboardView';
import { StudyView } from './views/StudyView';
import { ExamView } from './views/ExamView';
import { ReviewListsView } from './views/ReviewListsView';
import { SignsLibraryView } from './views/SignsLibraryView';
import { CheatSheetView } from './views/CheatSheetView';
import { PracticalView } from './views/PracticalView';
import { AnalyticsView } from './views/AnalyticsView';

const VIEW_TITLES: Record<Exclude<AppView, 'dashboard'>, { title: string; subtitle: string }> = {
  study: {
    title: 'Học tập 250 câu hỏi GPLX Hạng A',
    subtitle: 'Chọn đáp án để xem giải thích & mẹo nhớ tức thì',
  },
  signs: {
    title: 'Thư viện Biển báo giao thông',
    subtitle: 'Chuẩn QCVN 41:2024/BGTVT gồm 6 nhóm biển báo & vạch kẻ đường',
  },
  exam: {
    title: 'Thi thử • Hạng A',
    subtitle: '25 câu / 19 phút • Đạt từ 23/25 và không sai câu điểm liệt',
  },
  'frequent-wrong': {
    title: 'Câu Hay sai',
    subtitle: 'Từng sai • Xếp giảm dần theo số lần sai (Học tập & Thi thử)',
  },
  'current-wrong': {
    title: 'Danh sách câu Đang sai',
    subtitle: 'Ôn lại và trả lời đúng để gỡ khỏi danh sách',
  },
  bookmarks: {
    title: 'Câu hỏi Đã đánh dấu',
    subtitle: 'Ôn tập riêng các câu bạn đã lưu',
  },
  cheatsheet: {
    title: 'Tổng hợp kiến thức & Mẹo thi',
    subtitle: 'Tốc độ, sa hình 5 bước, 20 câu điểm liệt & cặp biển hay nhầm',
  },
  practical: {
    title: 'Thực hành Sa hình Hạng A',
    subtitle: '4 bài thi liên hoàn cho mô tô > 125cc & quy định trừ điểm',
  },
  analytics: {
    title: 'Kết quả & Thống kê ôn tập',
    subtitle: 'Chỉ số sẵn sàng đi thi, biểu đồ điểm & lịch sử làm bài',
  },
};

export function App() {
  const [view, setView] = useState<AppView>('dashboard');
  const [studyFilter, setStudyFilter] = useState<StudyLaunchFilter | undefined>(undefined);
  const [studyNonce, setStudyNonce] = useState(0);
  const [examReviewTarget, setExamReviewTarget] = useState<ExamResult | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const theme = useAppStore((s) => s.settings.theme ?? 'dark');
  const { config, questions } = useActiveBank();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme !== 'light');
  }, [theme]);

  const navigate = (nextView: AppView, nextStudyFilter?: StudyLaunchFilter) => {
    if (nextView === 'study') {
      setStudyFilter(nextStudyFilter);
      setStudyNonce((n) => n + 1);
    }
    if (nextView !== 'exam') {
      setExamReviewTarget(null);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100">
      {view !== 'dashboard' && (
        <TopNav
          currentView={view}
          title={
            view === 'study'
              ? `Học tập ${questions.length} câu hỏi GPLX ${config.label}`
              : view === 'exam'
                ? `Thi thử • ${config.label}`
                : view === 'practical'
                  ? `Thực hành Sa hình • ${config.label}`
                  : VIEW_TITLES[view].title
          }
          subtitle={
            view === 'exam'
              ? `${config.totalQuestions} câu / ${Math.round(config.durationSec / 60)} phút • Đạt từ ${config.passScore}/${config.totalQuestions} và không sai câu điểm liệt`
              : view === 'cheatsheet'
                ? `Tốc độ, sa hình, ${config.criticalTotal} câu điểm liệt & cặp biển hay nhầm (${config.label})`
                : view === 'practical'
                  ? config.bank === 'oto600'
                    ? `11 bài thi sa hình ô tô (${config.vehicleDesc}) & bảng trừ điểm`
                    : `4 bài thi sa hình mô tô (${config.vehicleDesc}) & quy định trừ điểm`
                  : VIEW_TITLES[view].subtitle
          }
          onNavigate={(v) => navigate(v)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {view === 'dashboard' ? (
        <DashboardView
          onNavigate={navigate}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {view === 'study' && <StudyView key={studyNonce} initialFilter={studyFilter} />}
          {view === 'signs' && (
            <SignsLibraryView
              onJumpToQuestion={(f) => navigate('study', f)}
            />
          )}
          {view === 'exam' && (
            <ExamView
              externalReviewResult={examReviewTarget}
              onClearExternalReview={() => setExamReviewTarget(null)}
            />
          )}
          {view === 'frequent-wrong' && <ReviewListsView kind="frequent-wrong" />}
          {view === 'current-wrong' && <ReviewListsView kind="current-wrong" />}
          {view === 'bookmarks' && <ReviewListsView kind="bookmarks" />}
          {view === 'cheatsheet' && (
            <CheatSheetView onJumpToStudy={(f) => navigate('study', f)} />
          )}
          {view === 'practical' && <PracticalView />}
          {view === 'analytics' && (
            <AnalyticsView
              onReviewExam={(res) => {
                setExamReviewTarget(res);
                setView('exam');
              }}
              onStartExam={() => navigate('exam')}
            />
          )}
        </main>
      )}

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

export default App;
