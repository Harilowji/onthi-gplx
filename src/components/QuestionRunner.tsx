import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Keyboard,
  Lightbulb,
  RotateCcw,
  Send,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { Question } from '../types';
import { useActiveBank, useAppStore } from '../store/useAppStore';
import { resolveDisplayedStudyOption } from '../store/reviewHelpers';
import { QuestionImageFrame } from './QuestionImageFrame';

export type RunnerMode = 'study' | 'exam' | 'review';

interface QuestionRunnerProps {
  questions: Question[];
  mode: RunnerMode;
  initialIndex?: number;
  // For exam / review modes, pass local answers map; for study mode, reads/writes global store
  examAnswers?: Record<number, number>;
  onSelectExamOption?: (questionId: number, optionIndex: number) => void;
  // Exam timer & submission
  remainingSec?: number;
  onRequestSubmitExam?: () => void;
  /** Maps original question ID -> 1-based position in the exam (for exam & review modes) */
  examOrderById?: Record<number, number>;
  wrongCountById?: Record<number, number>;
  onDismissWrongCount?: (questionId: number) => void;
  headerExtra?: React.ReactNode;
  emptyMessage?: string;
}

export const QuestionRunner: React.FC<QuestionRunnerProps> = ({
  questions,
  mode,
  initialIndex = 0,
  examAnswers,
  onSelectExamOption,
  remainingSec,
  onRequestSubmitExam,
  examOrderById,
  wrongCountById,
  onDismissWrongCount,
  headerExtra,
  emptyMessage = 'Không có câu hỏi nào phù hợp với bộ lọc hiện tại.',
}) => {
  const { settings, recordStudyAnswer, toggleBookmark } = useAppStore();
  const { answers: studyAnswers, bookmarks, chapters } = useActiveBank();

  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, questions.length - 1)),
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const autoAdvanceTimer = useRef<number | null>(null);

  const listKey = useMemo(() => questions.map((q) => q.id).join(','), [questions]);
  const prevInitialIndexRef = useRef(initialIndex);
  const prevListKeyRef = useRef(listKey);

  // Only update currentIndex when initialIndex changes or the actual list of IDs changes
  useEffect(() => {
    const initialChanged = prevInitialIndexRef.current !== initialIndex;
    const listChanged = prevListKeyRef.current !== listKey;
    prevInitialIndexRef.current = initialIndex;
    prevListKeyRef.current = listKey;

    if (questions.length === 0) {
      setCurrentIndex(0);
      return;
    }

    if (initialChanged) {
      if (initialIndex >= 0 && initialIndex < questions.length) {
        setCurrentIndex(initialIndex);
      }
      return;
    }

    if (listChanged) {
      setCurrentIndex((prev) => Math.min(Math.max(0, prev), questions.length - 1));
    }
  }, [listKey, initialIndex, questions.length]);

  const currentQ = questions[currentIndex];
  const nextQ = questions[currentIndex + 1];

  useEffect(() => {
    setLightboxOpen(false);
    setIsRetrying(false);
    return () => {
      if (autoAdvanceTimer.current) {
        window.clearTimeout(autoAdvanceTimer.current);
      }
    };
  }, [currentIndex, currentQ?.id]);

  const activeAnswers = mode === 'study' ? studyAnswers : examAnswers || {};
  const storedSelectedOpt = currentQ ? activeAnswers[currentQ.id] : undefined;
  const selectedOpt =
    mode === 'study' ? resolveDisplayedStudyOption(storedSelectedOpt, isRetrying) : storedSelectedOpt;
  const isBookmarked = currentQ ? bookmarks.includes(currentQ.id) : false;

  const startRetry = () => {
    if (autoAdvanceTimer.current) {
      window.clearTimeout(autoAdvanceTimer.current);
    }
    setIsRetrying(true);
  };

  const chapterMeta = useMemo(
    () => (currentQ ? chapters.find((c) => c.id === currentQ.chapterId) : undefined),
    [currentQ, chapters],
  );

  const handleChooseOption = (optIdx: number) => {
    if (!currentQ) return;
    if (mode === 'review') return;

    if (mode === 'exam') {
      onSelectExamOption?.(currentQ.id, optIdx);
      return;
    }

    const isCorrect = optIdx === currentQ.correctIndex;
    setIsRetrying(false);
    recordStudyAnswer(currentQ.id, optIdx, isCorrect);

    if (autoAdvanceTimer.current) {
      window.clearTimeout(autoAdvanceTimer.current);
    }
    if (settings.autoAdvanceOnCorrect && isCorrect && currentIndex < questions.length - 1) {
      autoAdvanceTimer.current = window.setTimeout(() => {
        setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
      }, 650);
    }
  };

  // Global desktop keyboard shortcuts (bound once; reads latest state via ref)
  const keydownHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keydownHandlerRef.current = (e: KeyboardEvent) => {
    if (!currentQ) return;
    const target = e.target as HTMLElement | null;
    if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (lightboxOpen) return;
    if (document.querySelector('[role="dialog"]')) return;

    if (e.key >= '1' && e.key <= '4') {
      const idx = Number(e.key) - 1;
      if (idx < currentQ.options.length && mode !== 'review') {
        e.preventDefault();
        handleChooseOption(idx);
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      setCurrentIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
    } else if (e.key === 'z' || e.key === 'Z') {
      if (currentQ.image) {
        e.preventDefault();
        setLightboxOpen(true);
      }
    } else if (e.key === 'b' || e.key === 'B') {
      e.preventDefault();
      toggleBookmark(currentQ.id);
    } else if ((e.key === 'r' || e.key === 'R') && mode === 'study' && selectedOpt !== undefined) {
      e.preventDefault();
      startRetry();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (mode === 'exam') {
        onRequestSubmitExam?.();
      } else if (currentIndex < questions.length - 1) {
        setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => keydownHandlerRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (questions.length === 0 || !currentQ) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
        <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-600 dark:text-sky-400">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <p className="text-base font-semibold max-w-md leading-relaxed">{emptyMessage}</p>
      </div>
    );
  }

  const showFeedback =
    mode === 'review' || (mode === 'study' && selectedOpt !== undefined);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const answeredCount = questions.filter((q) => activeAnswers[q.id] !== undefined).length;
  const isExamFlow = mode === 'exam' || mode === 'review';
  const currentExamPos = isExamFlow ? (examOrderById?.[currentQ.id] ?? currentIndex + 1) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT PANE (68% -> 8/12 cols on desktop) */}
      <div className="lg:col-span-8 flex flex-col gap-3">
        <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col min-h-[440px] lg:min-h-[540px]">
          <div className="flex-1">
          {/* Question Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-lg bg-sky-500/15 border border-sky-500/35 dark:border-sky-400/30 text-sky-700 dark:text-sky-300 font-bold text-sm tabular-nums">
                {isExamFlow ? (
                  <>
                    Câu {currentExamPos}
                    <span className="ml-1.5 text-xs font-semibold text-sky-600/85 dark:text-sky-400/85 tabular-nums">
                      (#{currentQ.id})
                    </span>
                  </>
                ) : (
                  <>
                    Câu {currentQ.id}
                    <span className="ml-1.5 text-xs font-normal text-sky-600/80 dark:text-sky-400/80 tabular-nums">
                      ({currentIndex + 1}/{questions.length})
                    </span>
                  </>
                )}
              </span>
              {chapterMeta && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Chương {chapterMeta.id}: {chapterMeta.shortTitle}
                </span>
              )}
              {currentQ.isCritical && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/15 dark:bg-red-500/20 border border-red-500/40 dark:border-red-500/45 text-red-700 dark:text-red-300 text-xs font-bold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  CÂU ĐIỂM LIỆT
                </span>
              )}
              {wrongCountById && (wrongCountById[currentQ.id] ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/35 dark:border-amber-400/35 text-amber-700 dark:text-amber-300 text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Sai {wrongCountById[currentQ.id]} lần
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onDismissWrongCount && (wrongCountById?.[currentQ.id] ?? 0) > 0 && (
                <button
                  type="button"
                  data-testid="dismiss-wrong-count-btn"
                  onClick={() => onDismissWrongCount(currentQ.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 whitespace-nowrap"
                  title="Gỡ câu này khỏi danh sách Hay sai (không ảnh hưởng lịch sử đáp án)"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Đã thuộc (Gỡ)
                </button>
              )}
              {mode === 'study' && isRetrying && storedSelectedOpt !== undefined && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-700 dark:text-sky-300 text-xs font-semibold">
                  Chọn đáp án mới
                </span>
              )}
              {mode === 'study' && selectedOpt !== undefined && (
                <button
                  type="button"
                  data-testid="reload-question-btn"
                  onClick={startRetry}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    selectedOpt !== currentQ.correctIndex
                      ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/50 text-amber-700 dark:text-amber-300'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                  title="Làm lại câu này để chọn lại đáp án (Phím R)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Làm lại câu
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleBookmark(currentQ.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  isBookmarked
                    ? 'bg-amber-400/20 border-amber-500/50 dark:border-amber-400/50 text-amber-700 dark:text-amber-300'
                    : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                }`}
                title="Đánh dấu câu hỏi (Phím B)"
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 dark:fill-amber-300' : ''}`} />
                {isBookmarked ? 'Đã đánh dấu' : 'Đánh dấu'}
              </button>
            </div>
          </div>

          {/* Question Prompt */}
          <h2 className="mt-4 max-w-[72ch] text-lg sm:text-xl font-semibold leading-relaxed text-slate-900 dark:text-white">
            {currentQ.question}
          </h2>

          {/* Question Illustration inside clean white showcase frame */}
          {currentQ.image && (
            <QuestionImageFrame
              src={currentQ.image}
              alt={currentQ.imageAlt || `Hình minh họa câu ${currentQ.id}`}
              caption={
                isExamFlow
                  ? `Câu ${currentExamPos} (#${currentQ.id}): ${currentQ.question}`
                  : `Câu ${currentQ.id}: ${currentQ.question}`
              }
              nextImageSrc={nextQ?.image}
              externalOpen={lightboxOpen}
              onExternalOpenChange={setLightboxOpen}
            />
          )}

          {/* Answer Options */}
          <div key={currentQ.id} className="mt-4 flex flex-col gap-2.5">
            {currentQ.options.map((optText, idx) => {
              const isSelected = selectedOpt === idx;
              const isCorrectOption = idx === currentQ.correctIndex;

              let cardCls =
                'bg-slate-50 dark:bg-[#0F172A]/85 border-slate-200 dark:border-white/10 hover:border-sky-500/60 dark:hover:border-sky-400/50 hover:bg-sky-50/70 dark:hover:bg-slate-800/80 text-slate-900 dark:text-slate-100';
              let badgeCls =
                'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15';

              if (showFeedback) {
                if (isCorrectOption) {
                  cardCls =
                    'bg-emerald-500/15 border-emerald-500/70 text-emerald-950 dark:text-emerald-100 shadow-sm shadow-emerald-500/10';
                  badgeCls = 'bg-emerald-500 text-white dark:text-slate-950 border-emerald-400 font-extrabold';
                } else if (isSelected) {
                  cardCls = 'bg-red-500/15 border-red-500/70 text-red-950 dark:text-red-100';
                  badgeCls = 'bg-red-500 text-white border-red-400 font-extrabold';
                } else {
                  cardCls =
                    'bg-slate-100/80 dark:bg-[#0F172A]/50 border-slate-200 dark:border-white/5 text-slate-500 dark:text-slate-400 opacity-80';
                }
              } else if (isSelected) {
                cardCls =
                  'bg-sky-500/15 border-sky-500 dark:border-sky-400 text-slate-950 dark:text-white shadow-sm shadow-sky-500/15';
                badgeCls = 'bg-sky-500 dark:bg-sky-400 text-white dark:text-slate-950 border-sky-400 dark:border-sky-300 font-extrabold';
              }

              return (
                <button
                  key={`${currentQ.id}-${idx}`}
                  type="button"
                  onClick={() => handleChooseOption(idx)}
                  disabled={mode === 'review'}
                  className={`w-full min-h-[44px] text-left flex items-start gap-3.5 p-3.5 sm:p-4 rounded-xl border ${cardCls} ${
                    mode === 'review' ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span
                    className={`shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold mt-0.5 ${badgeCls}`}
                  >
                    {idx + 1}
                  </span>
                  <span className="flex-1 text-sm sm:text-base leading-relaxed">{optText}</span>
                  {showFeedback && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  {showFeedback && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation & Quick Tip */}
          {showFeedback && (
            <div className="mt-5 rounded-xl bg-sky-50/80 dark:bg-slate-900/80 border border-sky-300 dark:border-sky-500/25 p-4 sm:p-5 space-y-3 animate-fadeIn">
              <div className="flex items-start gap-2.5">
                <Lightbulb className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase tracking-wider font-bold text-amber-700 dark:text-amber-300 mb-1">
                    Giải thích chi tiết
                  </div>
                  <p className="max-w-[72ch] text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {currentQ.explanation}
                  </p>
                </div>
              </div>
              {currentQ.tip && (
                <div className="pt-2.5 border-t border-sky-200 dark:border-white/10 flex items-center gap-2 text-xs sm:text-sm text-sky-800 dark:text-sky-300">
                  <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-500/35 dark:border-sky-400/30 font-bold shrink-0">
                    Mẹo nhớ
                  </span>
                  <span>{currentQ.tip}</span>
                </div>
              )}
              {mode === 'study' && selectedOpt !== undefined && selectedOpt !== currentQ.correctIndex && (
                <div className="pt-2.5 border-t border-sky-200 dark:border-white/10 flex items-center justify-between gap-3">
                  <span className="text-xs text-red-600 dark:text-red-300 font-medium">
                    Bạn vừa chọn chưa đúng — bấm Làm lại để tự chọn lại đáp án đúng cho nhanh nhớ!
                  </span>
                  <button
                    type="button"
                    onClick={startRetry}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Làm lại ngay (R)
                  </button>
                </div>
              )}
            </div>
          )}

          </div>
        </div>

        {/* Sticky Bottom Navigation Bar (fixed position prevents vertical jumping across questions) */}
        <div className="sticky bottom-3 z-20 glass-card rounded-2xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none text-sm font-semibold text-slate-800 dark:text-slate-100 shrink-0 whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            Câu trước
          </button>

          {settings.showKeyboardHints && (
            <div className="hidden xl:flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
              <Keyboard className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              <span>[1-4] Chọn</span>
              <span>•</span>
              <span>[←/→] Chuyển câu</span>
              <span>•</span>
              <span className={currentQ.image ? '' : 'opacity-45'} title={currentQ.image ? 'Phóng to ảnh' : 'Chỉ dùng khi câu có hình ảnh'}>
                [Z] Phóng to ảnh
              </span>
              <span>•</span>
              <span>[B] Đánh dấu</span>
              {mode === 'study' && (
                <>
                  <span>•</span>
                  <span className={selectedOpt !== undefined ? '' : 'opacity-45'}>[R] Làm lại</span>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
            disabled={currentIndex >= questions.length - 1}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:pointer-events-none text-sm font-bold text-white dark:text-slate-950 shrink-0 whitespace-nowrap"
          >
            Câu tiếp
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* RIGHT PANE (32% -> 4/12 cols on desktop) */}
      <div className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
        {mode === 'exam' && remainingSec !== undefined && (
          <div className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-xl ${
                  remainingSec <= 120
                    ? 'bg-red-500/20 text-red-400 animate-pulse'
                    : 'bg-sky-500/15 text-sky-400'
                }`}
              >
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                  Thời gian còn lại
                </div>
                <div
                  className={`text-xl font-extrabold tabular-nums ${
                    remainingSec <= 120 ? 'text-red-500 dark:text-red-400' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {formatTimer(remainingSec)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onRequestSubmitExam}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/15 transition"
            >
              <Send className="w-4 h-4" />
              Nộp bài
            </button>
          </div>
        )}

        {headerExtra}

        <div className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
              Bảng câu hỏi
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Đã chọn: <strong className="text-sky-600 dark:text-sky-400">{answeredCount}</strong>/{questions.length}
            </span>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[380px] overflow-y-auto scroll-pt-2 pr-1">
            {questions.map((q, idx) => {
              const ans = activeAnswers[q.id];
              const isCurrent = idx === currentIndex;
              const qBookmarked = bookmarks.includes(q.id);

              let cellCls =
                'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/30';
              if (mode === 'exam') {
                if (ans !== undefined) {
                  cellCls = 'bg-sky-500/20 text-sky-800 dark:text-sky-200 border-sky-500/50 dark:border-sky-400/50';
                }
              } else if (ans !== undefined) {
                if (ans === q.correctIndex) {
                  cellCls = 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/50';
                } else {
                  cellCls = 'bg-red-500/20 text-red-800 dark:text-red-300 border-red-500/50';
                }
              }

              const cellLabel = isExamFlow ? (examOrderById?.[q.id] ?? idx + 1) : q.id;
              const cellTitle = isExamFlow
                ? `Câu ${cellLabel} (#${q.id})${q.isCritical ? ' (Điểm liệt)' : ''}`
                : `Câu ${q.id}${q.isCritical ? ' (Điểm liệt)' : ''}`;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative h-9 rounded-lg border text-xs font-bold flex items-center justify-center ${cellCls} ${
                    isCurrent ? 'ring-2 ring-sky-500 dark:ring-sky-400 ring-offset-1 ring-offset-white dark:ring-offset-[#151E32]' : ''
                  }`}
                  title={cellTitle}
                >
                  {cellLabel}
                  {q.isCritical && (
                    <span
                      className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-red-500"
                      title="Câu điểm liệt"
                    />
                  )}
                  {qBookmarked && (
                    <span
                      className="absolute bottom-0.5 left-0.5 w-1.5 h-1.5 rounded-full bg-amber-400"
                      title="Đã đánh dấu"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 gap-y-1.5 gap-x-2 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-slate-200 dark:bg-slate-800 border border-slate-400 dark:border-white/20" />
              Chưa làm
            </div>
            {mode === 'exam' ? (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-sky-500/40 border border-sky-400" />
                Đã chọn
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500/40 border border-emerald-400" />
                  Đúng
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-red-500/40 border border-red-400" />
                  Sai
                </div>
              </>
            )}
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Điểm liệt
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Đánh dấu
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
