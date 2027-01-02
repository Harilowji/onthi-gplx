import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  XCircle,
} from 'lucide-react';
import type { ExamResult, Question } from '../types';
import {
  buildFixedExamSets,
  buildRandomExamQuestionIds,
  getLicenseConfig,
} from '../data/chapters';
import { getQuestionMapForBank } from '../data';
import { useActiveBank, useAppStore } from '../store/useAppStore';
import { summarizeCriticalFailures } from '../store/reviewHelpers';
import { QuestionRunner } from '../components/QuestionRunner';
import { evaluateExamAnswers } from '../utils/examScoring';

interface ExamViewProps {
  externalReviewResult?: ExamResult | null;
  onClearExternalReview?: () => void;
}

type ExamStage = 'hub' | 'active' | 'result';

export const ExamView: React.FC<ExamViewProps> = ({
  externalReviewResult,
  onClearExternalReview,
}) => {
  const saveExamResult = useAppStore((s) => s.saveExamResult);
  const { licenseClass, config, bank, questions, questionById, examHistory } = useActiveBank();
  const fixedSets = useMemo(
    () => buildFixedExamSets(questions, licenseClass),
    [questions, licenseClass],
  );

  const [stage, setStage] = useState<ExamStage>(externalReviewResult ? 'result' : 'hub');
  const [activeMode, setActiveMode] = useState<'random' | 'fixed'>('random');
  const [activeSetNumber, setActiveSetNumber] = useState<number | undefined>(undefined);
  const [activeTitle, setActiveTitle] = useState(`Đề ngẫu nhiên • ${config.label}`);
  const [questionIds, setQuestionIds] = useState<number[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<number, number>>({});
  const [remainingSec, setRemainingSec] = useState(config.durationSec);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [currentResult, setCurrentResult] = useState<ExamResult | null>(
    externalReviewResult ?? null,
  );
  const [onlyShowWrong, setOnlyShowWrong] = useState(false);
  const submittedRef = useRef(false);
  const deadlineMsRef = useRef<number>(0);
  const finalizeExamRef = useRef<() => void>(() => {});

  const prevLicenseRef = useRef(licenseClass);

  useEffect(() => {
    if (prevLicenseRef.current !== licenseClass) {
      prevLicenseRef.current = licenseClass;
      if (stage === 'active') {
        setStage('hub');
        setShowSubmitModal(false);
        setShowExitModal(false);
      }
    }
  }, [licenseClass, stage]);

  useEffect(() => {
    if (externalReviewResult) {
      setCurrentResult(externalReviewResult);
      setQuestionIds(externalReviewResult.questionIds);
      setExamAnswers(externalReviewResult.answers);
      setStage('result');
      setOnlyShowWrong(false);
    }
  }, [externalReviewResult]);

  const activeQuestions = useMemo(
    () => questionIds.map((id) => questionById[id]).filter(Boolean),
    [questionIds, questionById],
  );

  const finalizeExam = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setShowSubmitModal(false);
    const qs = questionIds.map((id) => questionById[id]).filter(Boolean);
    const { correctCount, totalCount, failedCritical, passed } = evaluateExamAnswers(
      qs,
      examAnswers,
      config.passScore,
    );
    const durationUsedSec = Math.min(
      config.durationSec,
      Math.max(0, config.durationSec - remainingSec),
    );
    const result: ExamResult = {
      id: `exam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: activeTitle,
      licenseClass,
      bank,
      mode: activeMode,
      examSetNumber: activeSetNumber,
      dateISO: new Date().toISOString(),
      durationUsedSec,
      questionIds,
      answers: examAnswers,
      correctCount,
      totalCount,
      failedCritical,
      passed,
    };

    saveExamResult(result);
    setCurrentResult(result);
    setOnlyShowWrong(false);
    setStage('result');
  }, [
    questionIds,
    questionById,
    examAnswers,
    activeTitle,
    licenseClass,
    bank,
    config,
    activeMode,
    activeSetNumber,
    remainingSec,
    saveExamResult,
  ]);

  finalizeExamRef.current = finalizeExam;

  // Close submit or exit modal with Escape
  useEffect(() => {
    if (!showSubmitModal && !showExitModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowSubmitModal(false);
        setShowExitModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSubmitModal, showExitModal]);

  // Monotonic deadline countdown timer (immune to answer-click resets and tab throttling drift)
  useEffect(() => {
    if (stage !== 'active') return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadlineMsRef.current - Date.now()) / 1000));
      setRemainingSec((prev) => (prev === next ? prev : next));
      if (next <= 0) {
        finalizeExamRef.current();
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [stage]);

  const startExam = (mode: 'random' | 'fixed', setNum?: number) => {
    submittedRef.current = false;
    onClearExternalReview?.();
    const ids =
      mode === 'random'
        ? buildRandomExamQuestionIds(questions, licenseClass)
        : fixedSets[(setNum ?? 1) - 1] ?? [];
    setActiveMode(mode);
    setActiveSetNumber(setNum);
    setActiveTitle(
      mode === 'random' ? `Đề ngẫu nhiên • ${config.label}` : `${config.label} • Đề số ${setNum}`,
    );
    setQuestionIds(ids);
    setExamAnswers({});
    deadlineMsRef.current = Date.now() + config.durationSec * 1000;
    setRemainingSec(config.durationSec);
    setShowSubmitModal(false);
    setShowExitModal(false);
    setCurrentResult(null);
    setStage('active');
  };

  // Latest result per fixed exam set for current licenseClass
  const classExamHistory = useMemo(
    () => examHistory.filter((r) => (r.licenseClass ?? 'A') === licenseClass),
    [examHistory, licenseClass],
  );

  const latestBySet = useMemo(() => {
    const map: Record<number, ExamResult> = {};
    for (const r of classExamHistory) {
      if (r.mode === 'fixed' && r.examSetNumber && !map[r.examSetNumber]) {
        map[r.examSetNumber] = r;
      }
    }
    return map;
  }, [classExamHistory]);

  const randomPassedCount = useMemo(
    () => classExamHistory.filter((r) => r.mode === 'random' && r.passed).length,
    [classExamHistory],
  );

  const activeExamOrderById = useMemo(
    () => Object.fromEntries(activeQuestions.map((q, idx) => [q.id, idx + 1])),
    [activeQuestions],
  );

  if (stage === 'active') {
    const unanswered = activeQuestions.filter((q) => examAnswers[q.id] === undefined).length;
    return (
      <div className="space-y-4">
        <div className="glass-card rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
            <span className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{activeTitle}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">• Đạt từ {config.passScore}/{config.totalQuestions} và không sai câu điểm liệt</span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (Object.keys(examAnswers).length > 0) {
                setShowExitModal(true);
              } else {
                setStage('hub');
              }
            }}
            className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-300 transition"
          >
            Thoát bài thi
          </button>
        </div>

        {showExitModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
            onClick={() => setShowExitModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-exam-modal-title"
          >
            <div
              className="w-full max-w-md glass-card rounded-2xl p-6 space-y-4 border border-slate-200 dark:border-white/15"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 id="exit-exam-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                  Xác nhận thoát bài thi?
                </h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Bạn đã chọn đáp án cho <strong>{Object.keys(examAnswers).length}/{activeQuestions.length}</strong> câu. Nếu thoát ngay bây giờ, bài thi sẽ không được lưu vào lịch sử.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExitModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 transition"
                >
                  Tiếp tục làm bài
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExitModal(false);
                    setStage('hub');
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs sm:text-sm font-bold text-white transition"
                >
                  Thoát &amp; hủy bài
                </button>
              </div>
            </div>
          </div>
        )}

        <QuestionRunner
          questions={activeQuestions}
          mode="exam"
          examAnswers={examAnswers}
          onSelectExamOption={(qid, optIdx) =>
            setExamAnswers((prev) => ({ ...prev, [qid]: optIdx }))
          }
          remainingSec={remainingSec}
          onRequestSubmitExam={() => setShowSubmitModal(true)}
          examOrderById={activeExamOrderById}
        />

        {showSubmitModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
            onClick={() => setShowSubmitModal(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Xác nhận nộp bài thi"
          >
            <div
              className="w-full max-w-md glass-card rounded-2xl p-6 space-y-4 border border-slate-200 dark:border-white/15"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-500 dark:text-amber-400 shrink-0" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Xác nhận nộp bài thi?</h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {unanswered > 0
                  ? `Bạn vẫn còn ${unanswered} câu chưa chọn đáp án. Bạn có chắc chắn muốn nộp bài ngay bây giờ?`
                  : `Bạn đã trả lời đầy đủ ${activeQuestions.length}/${activeQuestions.length} câu hỏi. Nhấn Nộp bài để chấm điểm ngay.`}
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Làm tiếp
                </button>
                <button
                  type="button"
                  onClick={finalizeExam}
                  className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-sm font-bold text-slate-950"
                >
                  Nộp bài ngay
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'result' && currentResult) {
    const resultBank =
      currentResult.bank ?? getLicenseConfig(currentResult.licenseClass ?? licenseClass).bank;
    const resultQuestionById = getQuestionMapForBank(resultBank);
    const resultQs: Question[] = currentResult.questionIds
      .map((id) => resultQuestionById[id])
      .filter(Boolean);
    const resultOrderById: Record<number, number> = Object.fromEntries(
      resultQs.map((q, idx) => [q.id, idx + 1]),
    );
    const reviewQuestions = onlyShowWrong
      ? resultQs.filter((q) => currentResult.answers[q.id] !== q.correctIndex)
      : resultQs;
    const critSummary = summarizeCriticalFailures(
      resultQs,
      currentResult.answers,
      resultOrderById,
    );
    const wrongChosenCount = resultQs.filter(
      (q) =>
        currentResult.answers[q.id] !== undefined &&
        currentResult.answers[q.id] !== q.correctIndex,
    ).length;
    const unansweredCount = resultQs.filter(
      (q) => currentResult.answers[q.id] === undefined,
    ).length;

    const minsUsed = Math.floor(currentResult.durationUsedSec / 60);
    const secsUsed = currentResult.durationUsedSec % 60;

    return (
      <div className="space-y-5">
        {/* Giant Result Banner */}
        <div
          className={`rounded-2xl p-6 sm:p-7 border ${
            currentResult.passed
              ? 'bg-emerald-500/10 border-emerald-500/40'
              : 'bg-red-500/10 border-red-500/40'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`p-3.5 rounded-2xl ${
                  currentResult.passed
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {currentResult.passed ? (
                  <Award className="w-9 h-9" />
                ) : (
                  <XCircle className="w-9 h-9" />
                )}
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
                  {currentResult.title}
                </div>
                <h2
                  data-testid="exam-verdict"
                  className={`text-2xl sm:text-3xl font-extrabold mt-0.5 ${
                    currentResult.passed
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {currentResult.passed
                    ? 'ĐẠT KỲ THI SÁT HẠCH'
                    : currentResult.failedCritical
                      ? critSummary.verdictTitle
                      : 'KHÔNG ĐẠT'}
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                  Đúng <strong className="text-slate-900 dark:text-white">{currentResult.correctCount}/{currentResult.totalCount}</strong> câu
                  {' • '}Thời gian làm bài:{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {minsUsed} phút {secsUsed} giây
                  </strong>
                  {currentResult.failedCritical && critSummary.detailText && (
                    <span className="ml-2 text-red-600 dark:text-red-300 font-semibold">
                      • {critSummary.detailText}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  startExam(currentResult.mode, currentResult.examSetNumber)
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition"
              >
                <RotateCcw className="w-4 h-4" />
                Thi lại đề này
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearExternalReview?.();
                  setStage('hub');
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 font-semibold text-sm transition"
              >
                Chọn đề khác
              </button>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Đúng: {currentResult.correctCount}
              </span>
              <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-300 font-semibold">
                <XCircle className="w-4 h-4" />
                Chọn sai: {wrongChosenCount}
              </span>
              {unansweredCount > 0 && (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300 font-semibold">
                  <AlertTriangle className="w-4 h-4" />
                  Chưa làm: {unansweredCount}
                </span>
              )}
              {currentResult.failedCritical && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-500/20 text-red-700 dark:text-red-200 font-bold text-xs">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  LIỆT
                </span>
              )}
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900/70 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/10">
              <input
                type="checkbox"
                checked={onlyShowWrong}
                onChange={(e) => setOnlyShowWrong(e.target.checked)}
                className="accent-red-500 w-4 h-4"
              />
              Chỉ xem câu sai / chưa làm ({currentResult.totalCount - currentResult.correctCount})
            </label>
          </div>
        </div>

        <QuestionRunner
          questions={reviewQuestions}
          mode="review"
          examAnswers={currentResult.answers}
          examOrderById={resultOrderById}
          emptyMessage={`Chúc mừng! Bạn đã làm đúng toàn bộ ${currentResult.totalCount}/${currentResult.totalCount} câu trong bài thi này.`}
        />
      </div>
    );
  }

  // HUB SCREEN matching 475.jpg
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header matching 475.jpg */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">Thi thử • {config.label}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {config.totalQuestions} câu / {Math.round(config.durationSec / 60)} phút • Đạt từ {config.passScore}/{config.totalQuestions} trở lên và không sai câu điểm liệt
          </p>
        </div>

        {/* Traffic light triangle 2026 badge */}
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/15 via-slate-100 to-amber-500/15 dark:from-emerald-500/20 dark:via-slate-800 dark:to-amber-500/20 border border-emerald-500/40 dark:border-emerald-400/35 flex flex-col items-center justify-center shadow">
          <div className="flex items-center gap-0.5 mb-0.5">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>
          <span className="text-[10px] font-extrabold tracking-wider text-amber-600 dark:text-amber-300">2026</span>
        </div>
      </div>

      {/* Prominent Random Exam Card matching 475.jpg */}
      <button
        type="button"
        onClick={() => startExam('random')}
        className="w-full rounded-2xl bg-white hover:bg-sky-50/70 dark:bg-[#162238] dark:hover:bg-[#1B2B47] border border-sky-400/45 dark:border-sky-400/35 hover:border-sky-500 dark:hover:border-sky-400/70 p-4 sm:p-5 text-left flex items-center justify-between gap-4 transition-all shadow-sm dark:shadow-lg"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-sky-500/15 dark:bg-sky-500/20 border border-sky-400/40 dark:border-sky-400/35 flex items-center justify-center shrink-0">
            <Shuffle className="w-6 h-6 text-sky-600 dark:text-[#38BDF8]" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="text-lg sm:text-xl font-extrabold text-sky-600 dark:text-[#38BDF8]">
              Đề ngẫu nhiên
            </div>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Mỗi lần tạo 1 đề khác nhau
            </div>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 pt-0.5">
              <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span>
                Đã đạt <strong className="text-slate-900 dark:text-white">{randomPassedCount}</strong> đề ngẫu nhiên
              </span>
            </div>
          </div>
        </div>

        <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" />
      </button>

      {/* 14 Fixed Exam Sets in 3-column grid matching 475.jpg */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {fixedSets.map((_, idx) => {
          const setNum = idx + 1;
          const prev = latestBySet[setNum];
          return (
            <button
              key={setNum}
              type="button"
              onClick={() => startExam('fixed', setNum)}
              className="rounded-2xl bg-white hover:bg-slate-50 dark:bg-[#161E2E] dark:hover:bg-[#1D283D] border border-slate-200 dark:border-white/10 hover:border-sky-400/60 dark:hover:border-sky-400/45 py-5 px-3 text-center flex flex-col items-center justify-center gap-1.5 transition-all shadow-sm"
            >
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                Đề số {setNum}
              </span>
              {!prev ? (
                <span className="text-xs sm:text-sm font-semibold text-slate-400 tabular-nums">
                  -- / {config.totalQuestions}
                </span>
              ) : prev.passed ? (
                <span className="text-xs sm:text-sm font-extrabold text-[#22C55E] tabular-nums">
                  {prev.correctCount} / {prev.totalCount}
                </span>
              ) : (
                <span className="text-xs sm:text-sm font-extrabold text-[#EF4444] tabular-nums">
                  {prev.correctCount} / {prev.totalCount}{prev.failedCritical ? ' (Liệt)' : ''}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
