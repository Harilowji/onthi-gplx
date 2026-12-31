import React, { useMemo } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  Compass,
  Flame,
  Lightbulb,
  OctagonAlert,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import type { AppView, StudyLaunchFilter } from '../types';
import { LICENSE_LIST } from '../data/chapters';
import { useActiveBank, useAppStore } from '../store/useAppStore';
import { ThemeToggleButton } from '../components/ThemeToggleButton';

interface DashboardViewProps {
  onNavigate: (view: AppView, studyFilter?: StudyLaunchFilter) => void;
  onOpenSettings: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenSettings,
}) => {
  const updateSettings = useAppStore((s) => s.updateSettings);
  const { licenseClass, config, questions, chapters, answers, wrongCounts, bookmarks, examHistory } =
    useActiveBank();

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let critDone = 0;

    for (const q of questions) {
      const ans = answers[q.id];
      if (ans !== undefined) {
        if (ans === q.correctIndex) {
          correct++;
          if (q.isCritical) critDone++;
        } else {
          wrong++;
        }
      }
    }
    const answered = correct + wrong;
    const remaining = questions.length - answered;
    const pct = questions.length > 0 ? Math.round((answered / questions.length) * 100) : 0;
    const frequentWrongCount = Object.values(wrongCounts).filter((c) => c > 0).length;

    return { correct, wrong, remaining, answered, pct, critDone, frequentWrongCount };
  }, [questions, answers, wrongCounts]);

  const latestExam = examHistory.find((r) => (r.licenseClass ?? 'A') === licenseClass);
  const classExamCount = examHistory.filter((r) => (r.licenseClass ?? 'A') === licenseClass).length;

  const practicalCardDesc =
    licenseClass === 'A1'
      ? '4 bài thi liên hoàn Hạng A1 (≤125cc), bảng trừ điểm & mẹo xe số/ga'
      : licenseClass === 'A'
        ? '4 bài thi liên hoàn Hạng A (>125cc), bảng trừ điểm & mẹo xe côn tay'
        : licenseClass === 'B1'
          ? '4 bài thi mô tô 3 bánh Hạng B1, thông số làn & mẹo giữ cân bằng'
          : `11 bài thi sa hình ô tô (${config.label}), bảng trừ điểm & lỗi truất quyền`;

  const headerSubtitle = `${config.vehicleDesc} • Bộ đề Cục CSGT (Công văn 2262 & QĐ 2560, từ 01/06/2025)`;

  return (
    <div className="min-h-screen pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* TOP HEADER */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
            {/* Traffic Light Triangle 2026 Emblem */}
            <div className="relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-2xl bg-slate-900 dark:bg-gradient-to-br dark:from-amber-400/20 dark:via-slate-800 dark:to-sky-500/20 border border-amber-400/45 flex flex-col items-center justify-center shadow-lg shadow-amber-500/10">
              <div className="flex items-center gap-1 mb-0.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/70" />
              </div>
              <span className="text-[11px] font-extrabold tracking-wider text-amber-300">2026</span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-lg sm:text-xl lg:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                  {questions.length} câu hỏi Ôn thi lý thuyết GPLX
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F5C451] text-slate-950 font-extrabold text-xs tracking-wide shadow shrink-0 whitespace-nowrap">
                  {config.label.toUpperCase()}
                </span>
              </div>
              <p
                className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 truncate"
                title={headerSubtitle}
              >
                {headerSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 whitespace-nowrap self-end sm:self-auto">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-sky-700 dark:text-sky-300 text-xs sm:text-sm font-semibold shrink-0 whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              Thống kê
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800/90 dark:hover:bg-slate-700 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold shrink-0 whitespace-nowrap"
              title="Cài đặt & Sao lưu"
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Cài đặt</span>
            </button>
          </div>
        </header>

        {/* LICENSE CLASS SELECTOR */}
        <section className="glass-card rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
              Chọn hạng GPLX:
            </span>
            {LICENSE_LIST.map((item) => {
              const active = item.code === licenseClass;
              return (
                <button
                  key={item.code}
                  type="button"
                  data-testid={`license-${item.code}`}
                  onClick={() => updateSettings({ licenseClass: item.code })}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold border ${
                    active
                      ? 'bg-[#F5C451] text-slate-950 border-amber-400 shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Thi: <strong className="text-slate-800 dark:text-slate-200">{config.totalQuestions} câu / {Math.round(config.durationSec / 60)}p</strong> • Đạt{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">{config.passScore}/{config.totalQuestions}</strong>
          </span>
        </section>

        {/* PROGRESS CARD */}
        <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
                Tiến độ ôn tập (Học tập &amp; Thi thử)
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {stats.answered}
                  <span className="text-base font-semibold text-slate-500 dark:text-slate-400">
                    {' '}
                    / {questions.length} câu
                  </span>
                </span>
                <span className="text-sm font-bold text-sky-600 dark:text-sky-400">
                  • {stats.pct}%
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('study', { chapterId: 'critical' })}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-red-700 dark:text-red-300 text-xs sm:text-sm font-bold transition"
            >
              <ShieldAlert className="w-4 h-4" />
              Điểm liệt: {stats.critDone}/{config.criticalTotal} câu đạt
            </button>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-900/90 border border-slate-300/60 dark:border-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${Math.max(stats.pct, stats.answered > 0 ? 2 : 0)}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5">
              <div className="text-xs text-emerald-700 dark:text-emerald-300/80 font-medium">
                Đã làm đúng
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-[#22C55E] tabular-nums">
                {stats.correct} đúng
              </div>
            </div>
            <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-3.5 py-2.5">
              <div className="text-xs text-red-700 dark:text-red-300/80 font-medium">
                Đang làm sai
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-red-600 dark:text-[#EF4444] tabular-nums">
                {stats.wrong} sai
              </div>
            </div>
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5">
              <div className="text-xs text-amber-700 dark:text-amber-300/80 font-medium">
                Chưa ôn tập
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-amber-600 dark:text-[#F59E0B] tabular-nums">
                {stats.remaining} còn lại
              </div>
            </div>
          </div>
        </section>

        {/* CHỨC NĂNG CHÍNH — 6 Large Vibrant Tiles */}
        <section className="space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 px-1">
            Chức năng chính
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {/* 1. Học tập */}
            <button
              type="button"
              onClick={() => onNavigate('study')}
              className="glass-card glass-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-sky-500/15 dark:bg-sky-500/20 border border-sky-500/30 dark:border-sky-400/35 flex items-center justify-center text-sky-600 dark:text-sky-400 group-hover:scale-105 transition">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">Học tập</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Ôn {questions.length} câu theo {chapters.length} chương &amp; {config.criticalTotal} câu điểm liệt
                </p>
              </div>
            </button>

            {/* 2. Biển báo */}
            <button
              type="button"
              onClick={() => onNavigate('signs')}
              className="glass-card glass-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/30 dark:border-amber-400/35 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-105 transition">
                <OctagonAlert className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">Biển báo</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Thư viện biển báo &amp; vạch kẻ chuẩn QCVN 41:2024
                </p>
              </div>
            </button>

            {/* 3. Thi thử */}
            <button
              type="button"
              onClick={() => onNavigate('exam')}
              className="glass-card glass-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/30 dark:border-emerald-400/35 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg font-bold text-slate-900 dark:text-white">Thi thử</span>
                  {latestExam && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        latestExam.passed
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-red-500/20 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {latestExam.passed ? 'ĐẠT' : 'TRƯỢT'} {latestExam.correctCount}/{latestExam.totalCount}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Đề ngẫu nhiên &amp; {config.fixedSetCount} bộ đề cố định ({config.totalQuestions} câu / {Math.round(config.durationSec / 60)} phút)
                </p>
              </div>
            </button>

            {/* 4. Hay sai */}
            <button
              type="button"
              onClick={() => onNavigate('frequent-wrong')}
              className="glass-card glass-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 group relative"
            >
              {stats.frequentWrongCount > 0 && (
                <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-700 dark:text-orange-300 text-xs font-bold tabular-nums">
                  {stats.frequentWrongCount}
                </span>
              )}
              <div className="w-12 h-12 rounded-2xl bg-orange-500/15 dark:bg-orange-500/20 border border-orange-500/30 dark:border-orange-400/35 flex items-center justify-center text-orange-600 dark:text-orange-400 group-hover:scale-105 transition">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">Hay sai</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Từng sai • Xếp giảm dần theo số lần sai để ôn xoáy sâu
                </p>
              </div>
            </button>

            {/* 5. Đang sai */}
            <button
              type="button"
              onClick={() => onNavigate('current-wrong')}
              className="glass-card glass-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 group relative"
            >
              {stats.wrong > 0 && (
                <span
                  data-testid="current-wrong-badge"
                  className="absolute top-3.5 right-3.5 min-w-[28px] h-7 px-2 rounded-full bg-[#EF4444] text-white text-xs font-extrabold flex items-center justify-center shadow-lg shadow-red-500/35 tabular-nums"
                >
                  {stats.wrong}
                </span>
              )}
              <div className="w-12 h-12 rounded-2xl bg-red-500/15 dark:bg-red-500/20 border border-red-500/30 dark:border-red-400/35 flex items-center justify-center text-red-600 dark:text-red-400 group-hover:scale-105 transition">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">Đang sai</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Tự động gỡ bỏ khi bạn trả lời đúng lại câu hỏi
                </p>
              </div>
            </button>

            {/* 6. Đánh dấu */}
            <button
              type="button"
              onClick={() => onNavigate('bookmarks')}
              className="glass-card glass-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 group relative"
            >
              {bookmarks.length > 0 && (
                <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-500/40 text-violet-700 dark:text-violet-300 text-xs font-bold tabular-nums">
                  {bookmarks.length}
                </span>
              )}
              <div className="w-12 h-12 rounded-2xl bg-violet-500/15 dark:bg-violet-500/20 border border-violet-500/30 dark:border-violet-400/35 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-105 transition">
                <Bookmark className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">Đánh dấu</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Danh sách các câu quan trọng bạn đã lưu (Bookmark)
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* GHI NHỚ & THỰC HÀNH & PHÂN TÍCH */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 px-1">
              Ghi nhớ
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('cheatsheet')}
              className="w-full glass-card glass-card-hover rounded-2xl p-5 text-left flex items-center gap-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-yellow-500/15 dark:bg-yellow-400/20 border border-yellow-500/30 dark:border-yellow-400/35 flex items-center justify-center text-yellow-600 dark:text-yellow-300 shrink-0 group-hover:scale-105 transition">
                <Lightbulb className="w-6 h-6" />
              </div>
              <div>
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  Tổng hợp kiến thức
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Mốc số phải nhớ, sa hình 5 bước, điểm liệt &amp; cặp biển hay nhầm
                </p>
              </div>
            </button>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 px-1">
              Thực hành
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('practical')}
              className="w-full glass-card glass-card-hover rounded-2xl p-5 text-left flex items-center gap-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-teal-500/15 dark:bg-teal-400/20 border border-teal-500/30 dark:border-teal-400/35 flex items-center justify-center text-teal-600 dark:text-teal-300 shrink-0 group-hover:scale-105 transition">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <div className="text-base font-bold text-slate-900 dark:text-white">Sa hình</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {practicalCardDesc}
                </p>
              </div>
            </button>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 px-1">
              Phân tích
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="w-full glass-card glass-card-hover rounded-2xl p-5 text-left flex items-center gap-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-pink-500/15 dark:bg-pink-500/20 border border-pink-500/30 dark:border-pink-400/35 flex items-center justify-center text-pink-600 dark:text-pink-300 shrink-0 group-hover:scale-105 transition">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  Kết quả &amp; Thống kê
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Độ sẵn sàng đi thi, biểu đồ điểm &amp; xem lại lịch sử ({classExamCount} đề)
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Quick Chapter Access */}
        <section className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Ôn nhanh theo {chapters.length} chương chuẩn
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Nhấn để mở đúng chương
            </span>
          </div>
          <div className={`grid grid-cols-1 sm:grid-cols-2 ${chapters.length === 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-5'} gap-2.5`}>
            {chapters.map((ch) => {
              const chQs = questions.filter((q) => q.chapterId === ch.id);
              const chCorrect = chQs.filter((q) => answers[q.id] === q.correctIndex).length;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onNavigate('study', { chapterId: ch.id })}
                  className="rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-900/70 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-white/10 hover:border-sky-500/40 dark:hover:border-sky-400/40 p-3 text-left transition"
                >
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span style={{ color: ch.accentColor }}>Chương {ch.id}</span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {chCorrect}/{ch.count}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">
                    {ch.shortTitle}
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.round((chCorrect / ch.count) * 100)}%`,
                        backgroundColor: ch.accentColor,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
