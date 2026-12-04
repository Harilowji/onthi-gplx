import React, { useMemo, useState } from 'react';
import { AlertCircle, Bookmark, Flame, RefreshCw } from 'lucide-react';
import { QUESTION_BY_ID, QUESTIONS } from '../data';
import { useAppStore } from '../store/useAppStore';
import { QuestionRunner } from '../components/QuestionRunner';

interface ReviewListsViewProps {
  kind: 'current-wrong' | 'frequent-wrong' | 'bookmarks';
}

export const ReviewListsView: React.FC<ReviewListsViewProps> = ({ kind }) => {
  const { answers, wrongCounts, bookmarks } = useAppStore();

  // Snapshot IDs for 'current-wrong' on mount/refresh so answering correctly doesn't yank the current card mid-view,
  // while the global store badge updates instantaneously!
  const [refreshTick, setRefreshTick] = useState(0);

  const liveWrongIds = useMemo(
    () =>
      QUESTIONS.filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex).map(
        (q) => q.id,
      ),
    [answers],
  );

  const [snapshotWrongIds] = useState<number[]>(() => liveWrongIds);
  const displayedWrongIds = useMemo(() => {
    if (refreshTick === 0) return snapshotWrongIds;
    return liveWrongIds;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTick, snapshotWrongIds]);

  const listQuestions = useMemo(() => {
    if (kind === 'current-wrong') {
      return displayedWrongIds.map((id) => QUESTION_BY_ID[id]).filter(Boolean);
    }
    if (kind === 'frequent-wrong') {
      return Object.entries(wrongCounts)
        .filter(([, cnt]) => cnt > 0)
        .sort((a, b) => b[1] - a[1] || Number(a[0]) - Number(b[0]))
        .map(([id]) => QUESTION_BY_ID[Number(id)])
        .filter(Boolean);
    }
    return bookmarks.map((id) => QUESTION_BY_ID[id]).filter(Boolean);
  }, [kind, displayedWrongIds, wrongCounts, bookmarks]);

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
        title: `Câu hay làm sai (${listQuestions.length} câu)`,
        desc: 'Được xếp hạng giảm dần theo số lần làm sai tích lũy qua cả lúc học tập và thi thử.',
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

        {kind === 'current-wrong' && displayedWrongIds.length !== liveWrongIds.length && (
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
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
        emptyMessage={headerInfo.empty}
      />
    </div>
  );
};
