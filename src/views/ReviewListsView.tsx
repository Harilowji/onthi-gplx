import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Bookmark, Flame, RefreshCw } from 'lucide-react';
import { useActiveBank, useAppStore } from '../store/useAppStore';
import { getCurrentWrongIds, sortFrequentWrongIds } from '../store/reviewHelpers';
import { QuestionRunner } from '../components/QuestionRunner';

interface ReviewListsViewProps {
  kind: 'current-wrong' | 'frequent-wrong' | 'bookmarks';
}

export const ReviewListsView: React.FC<ReviewListsViewProps> = ({ kind }) => {
  const clearWrongCount = useAppStore((s) => s.clearWrongCount);
  const { bank, questions, questionById, answers, wrongCounts, bookmarks } = useActiveBank();

  const liveWrongIds = useMemo(
    () => getCurrentWrongIds(questions, answers),
    [questions, answers],
  );

  // Snapshot IDs for 'current-wrong' on mount/bank-change/refresh so answering correctly doesn't yank
  // the active question mid-view, while the global store badge updates instantaneously.
  const [displayedWrongIds, setDisplayedWrongIds] = useState<number[]>(() => liveWrongIds);
  const prevBankRef = useRef(bank);

  useEffect(() => {
    if (prevBankRef.current !== bank) {
      prevBankRef.current = bank;
      setDisplayedWrongIds(liveWrongIds);
      return;
    }
    // If all answers were cleared (e.g. via Reset Progress in Settings), clear the snapshot too
    if (Object.keys(answers).length === 0 && displayedWrongIds.length > 0) {
      setDisplayedWrongIds([]);
    }
  }, [bank, liveWrongIds, answers, displayedWrongIds.length]);

  const listQuestions = useMemo(() => {
    if (kind === 'current-wrong') {
      return displayedWrongIds.map((id) => questionById[id]).filter(Boolean);
    }
    if (kind === 'frequent-wrong') {
      return sortFrequentWrongIds(wrongCounts)
        .map((id) => questionById[id])
        .filter(Boolean);
    }
    return bookmarks.map((id) => questionById[id]).filter(Boolean);
  }, [kind, displayedWrongIds, wrongCounts, bookmarks, questionById]);

  const headerInfo = useMemo(() => {
    if (kind === 'current-wrong') {
      return {
        icon: <AlertCircle className="w-5 h-5 text-red-400" />,
        title: `Câu đang làm sai (hiện còn ${liveWrongIds.length} câu)`,
        desc: 'Khi bạn chọn lại đáp án đúng, câu hỏi sẽ tự động được gỡ khỏi danh sách Đang sai và giảm số trên badge đỏ.',
        empty: 'Tuyệt vời! Hiện tại bạn không có câu nào đang làm sai.',
      };
    }
    if (kind === 'frequent-wrong') {
      return {
        icon: <Flame className="w-5 h-5 text-orange-400" />,
        title: `Từng sai • Xếp theo số lần sai (${listQuestions.length} câu)`,
        desc: 'Gồm các câu đã từng trả lời sai (≥ 1 lần), xếp giảm dần theo số lần sai qua Học tập & Thi thử. Bấm “Đã thuộc (Gỡ)” khi đã nắm chắc.',
        empty: 'Chưa ghi nhận câu hỏi nào bị làm sai. Hãy tiếp tục giữ phong độ!',
      };
    }
    return {
      icon: <Bookmark className="w-5 h-5 text-violet-400" />,
      title: `Câu đã đánh dấu (${listQuestions.length} câu)`,
      desc: 'Các câu hỏi bạn đã bấm Bookmark [B] để ôn tập riêng trước giờ thi.',
      empty: 'Bạn chưa đánh dấu câu hỏi nào. Hãy bấm [B] khi ôn tập để lưu câu cần chú ý.',
    };
  }, [kind, liveWrongIds.length, listQuestions.length]);

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 shrink-0">
            {headerInfo.icon}
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{headerInfo.title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">{headerInfo.desc}</p>
          </div>
        </div>

        {kind === 'current-wrong' &&
          (displayedWrongIds.length !== liveWrongIds.length ||
            displayedWrongIds.some((id, idx) => liveWrongIds[idx] !== id)) && (
          <button
            type="button"
            onClick={() => setDisplayedWrongIds(liveWrongIds)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200 text-xs font-bold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Làm mới danh sách ({liveWrongIds.length} câu còn sai)
          </button>
        )}
      </div>

      <QuestionRunner
        questions={listQuestions}
        mode="study"
        wrongCountById={kind === 'frequent-wrong' ? wrongCounts : undefined}
        onDismissWrongCount={
          kind === 'frequent-wrong' ? (qid) => clearWrongCount(qid, bank) : undefined
        }
        emptyMessage={headerInfo.empty}
      />
    </div>
  );
};
