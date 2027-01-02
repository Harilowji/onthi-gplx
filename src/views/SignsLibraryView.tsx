import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ImageOff, Search, X } from 'lucide-react';
import type { SignGroup, StudyLaunchFilter, TrafficSign } from '../types';
import { QUESTION_BY_ID_250, QUESTIONS_600, SIGNS } from '../data';
import { useActiveBank } from '../store/useAppStore';
import { resolveAssetUrl } from '../utils/assets';
import { matchesVietnameseQuery } from '../utils/vietnamese';

interface SignsLibraryViewProps {
  onJumpToQuestion: (filter: StudyLaunchFilter) => void;
}

const GROUP_TABS: { id: 'ALL' | SignGroup; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'P', label: 'Biển báo cấm' },
  { id: 'W', label: 'Biển báo nguy hiểm' },
  { id: 'R', label: 'Biển hiệu lệnh' },
  { id: 'I', label: 'Biển chỉ dẫn' },
  { id: 'S', label: 'Biển phụ' },
  { id: 'V', label: 'Vạch kẻ đường' },
];

const GROUP_BADGE: Record<SignGroup, string> = {
  P: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/35',
  W: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
  R: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35',
  I: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35',
  S: 'bg-slate-500/15 text-slate-700 dark:text-slate-200 border-slate-400/35',
  V: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
};

const normalizeQuestionText = (s: string) =>
  s.normalize('NFC').toLowerCase().replace(/[\s.,;:!?'"“”()-]+/g, ' ').trim();

// Known phrasing-variant pairs between moto250 and oto600 (identical visual question, slightly different wording)
const EXPLICIT_250_TO_600_ID: Record<number, number> = {
  129: 306,
  238: 543,
  244: 561,
};

// Precompute exact 1-to-1 question fingerprint (prompt + options + correctIndex) -> oto600 ID
// so generic prompts like "Biển này có ý nghĩa như thế nào?" map to the exact counterpart without colliding.
const QUESTION_600_ID_BY_FINGERPRINT: Map<string, number> = (() => {
  const map = new Map<string, number>();
  for (const q of QUESTIONS_600) {
    const key = `${normalizeQuestionText(q.question)}||${q.options.map(normalizeQuestionText).join('|')}||${q.correctIndex}`;
    if (!map.has(key)) map.set(key, q.id);
  }
  return map;
})();

const QUESTION_600_ID_BY_TEXT: Map<string, number> = (() => {
  const map = new Map<string, number>();
  for (const q of QUESTIONS_600) {
    const key = normalizeQuestionText(q.question);
    if (!map.has(key)) map.set(key, q.id);
  }
  return map;
})();

function getRelatedIdsForBank(sign: TrafficSign, bank: 'moto250' | 'oto600'): number[] {
  if (bank !== 'oto600') return sign.relatedQuestionIds;
  const mapped: number[] = [];
  for (const oldId of sign.relatedQuestionIds) {
    let matchId: number | undefined = EXPLICIT_250_TO_600_ID[oldId];
    if (matchId === undefined) {
      const oldQ = QUESTION_BY_ID_250[oldId];
      if (!oldQ) continue;
      const fp = `${normalizeQuestionText(oldQ.question)}||${oldQ.options.map(normalizeQuestionText).join('|')}||${oldQ.correctIndex}`;
      matchId =
        QUESTION_600_ID_BY_FINGERPRINT.get(fp) ??
        QUESTION_600_ID_BY_TEXT.get(normalizeQuestionText(oldQ.question));
    }
    if (matchId !== undefined && !mapped.includes(matchId)) {
      mapped.push(matchId);
    }
  }
  return mapped;
}

function SignImage({
  src,
  alt,
  containerClassName,
  imgClassName,
  lazy = true,
}: {
  src: string;
  alt: string;
  containerClassName: string;
  imgClassName: string;
  lazy?: boolean;
}) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const imgRef = useRef<HTMLImageElement | null>(null);
  const resolved = resolveAssetUrl(src);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) {
      setStatus(img.naturalWidth > 0 ? 'loaded' : 'error');
    } else {
      setStatus('loading');
    }
  }, [resolved]);

  return (
    <div
      className={`${containerClassName} flex items-center justify-center overflow-hidden ${
        status === 'loaded'
          ? 'bg-white border border-slate-200 dark:border-transparent shadow-inner'
          : 'bg-slate-200/80 dark:bg-slate-800/90 border border-slate-200 dark:border-white/10'
      } ${status === 'loading' ? 'animate-pulse' : ''}`}
    >
      {status === 'error' ? (
        <ImageOff className="w-6 h-6 text-slate-400 dark:text-slate-500" aria-hidden="true" />
      ) : (
        <img
          ref={imgRef}
          src={resolved}
          alt={alt}
          loading={lazy ? 'lazy' : undefined}
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`${imgClassName} ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}

export const SignsLibraryView: React.FC<SignsLibraryViewProps> = ({ onJumpToQuestion }) => {
  const { bank, questions } = useActiveBank();
  const [group, setGroup] = useState<'ALL' | SignGroup>('ALL');
  const [query, setQuery] = useState('');
  const [selectedSign, setSelectedSign] = useState<TrafficSign | null>(null);

  useEffect(() => {
    if (!selectedSign) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSelectedSign(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedSign]);

  const relatedIdsBySignCode = useMemo(() => {
    const map: Record<string, number[]> = {};
    for (const s of SIGNS) {
      map[s.code] = getRelatedIdsForBank(s, bank);
    }
    return map;
  }, [bank]);

  const resolvedRelatedIds = selectedSign ? (relatedIdsBySignCode[selectedSign.code] ?? []) : [];

  const countsByGroup = useMemo(() => {
    const counts: Record<string, number> = { ALL: SIGNS.length };
    for (const s of SIGNS) {
      counts[s.group] = (counts[s.group] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredSigns = useMemo(() => {
    const qTrimmed = query.trim();
    return SIGNS.filter((s) => {
      if (group !== 'ALL' && s.group !== group) return false;
      if (qTrimmed) {
        const hay = `${s.code} ${s.name} ${s.description}`;
        if (!matchesVietnameseQuery(hay, qTrimmed)) return false;
      }
      return true;
    });
  }, [group, query]);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Horizontal Underline Tabs + Search Bar matching 474.jpg */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="flex items-center flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap md:overflow-visible gap-x-1 border-b border-slate-200 dark:border-white/10 px-2 sm:px-4">
          {GROUP_TABS.map((t) => {
            const active = group === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setGroup(t.id)}
                className={`relative shrink-0 px-3 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 ${
                  active
                    ? 'text-sky-600 dark:text-[#38BDF8] border-sky-600 dark:border-[#38BDF8]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border-transparent'
                }`}
              >
                {t.label}
                <span className="ml-1 text-[11px] opacity-75">
                  ({countsByGroup[t.id] ?? 0})
                </span>
              </button>
            );
          })}
        </div>

        <div className="p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm mã biển (P.102, W.208) hoặc tên biển báo..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-white/15 focus:border-sky-500 dark:focus:border-[#38BDF8] focus:outline-none text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            {query && (
              <button
                type="button"
                aria-label="Xóa từ khóa tìm kiếm"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Hiển thị <strong className="text-sky-600 dark:text-sky-400">{filteredSigns.length}</strong> biển báo
          </span>
        </div>
      </div>

      {/* Horizontal Card List matching 474.jpg */}
      {filteredSigns.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center flex flex-col items-center gap-3 text-slate-600 dark:text-slate-300">
          <p>Không tìm thấy biển báo nào phù hợp với từ khóa &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGroup('ALL');
            }}
            className="px-4 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-700 dark:text-sky-300 text-xs sm:text-sm font-bold transition"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filteredSigns.map((sign) => (
            <button
              key={sign.code}
              type="button"
              onClick={() => setSelectedSign(sign)}
              className="w-full rounded-2xl bg-white hover:bg-sky-50/60 dark:bg-[#151E32] dark:hover:bg-[#1B2741] border border-slate-200 dark:border-white/10 hover:border-sky-500/45 dark:hover:border-sky-400/45 p-3.5 sm:p-4 text-left flex items-center gap-4 transition-all shadow-sm"
            >
              {/* Left: Crisp Sign Image with theme-synced loading skeleton */}
              <SignImage
                src={sign.image}
                alt={`${sign.code} - ${sign.name}`}
                containerClassName="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-xl p-2"
                imgClassName="max-w-full max-h-full object-contain"
                lazy
              />

              {/* Right: Biển số {code} + Bold Name */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                  Biển số {sign.code}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {sign.name}
                </h3>
                {(relatedIdsBySignCode[sign.code]?.length ?? 0) > 0 && (
                  <div className="pt-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
                    {relatedIdsBySignCode[sign.code].length} câu hỏi liên quan →
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedSign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          onClick={() => setSelectedSign(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-xl glass-card rounded-2xl p-6 space-y-5 border border-slate-200 dark:border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded text-xs font-bold border ${GROUP_BADGE[selectedSign.group]}`}
                >
                  Biển số {selectedSign.code}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                  {selectedSign.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Đóng chi tiết biển báo"
                onClick={() => setSelectedSign(null)}
                className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <SignImage
              src={selectedSign.image}
              alt={selectedSign.name}
              containerClassName="rounded-2xl p-5 min-h-[14rem] shadow-lg"
              imgClassName="max-h-52 object-contain"
              lazy={false}
            />

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {selectedSign.description}
            </p>

            {resolvedRelatedIds.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Câu hỏi liên quan trong bộ {questions.length} câu
                </div>
                <div className="flex flex-wrap gap-2">
                  {resolvedRelatedIds.map((qid) => (
                    <button
                      key={qid}
                      type="button"
                      onClick={() => {
                        setSelectedSign(null);
                        onJumpToQuestion({ chapterId: 'all', questionId: qid });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 dark:border-sky-400/35 text-sky-700 dark:text-sky-300 text-xs font-bold transition"
                    >
                      Câu {qid}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
