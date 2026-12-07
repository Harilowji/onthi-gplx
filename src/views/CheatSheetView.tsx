import React from 'react';
import {
  AlertTriangle,
  GitMerge,
  ShieldAlert,
  Target,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { StudyLaunchFilter } from '../types';
import { useActiveBank, useAppStore } from '../store/useAppStore';
import { resolveAssetUrl } from '../utils/assets';

interface CheatSheetViewProps {
  onJumpToStudy: (filter: StudyLaunchFilter) => void;
}

interface KeyNumberItem {
  badge: string;
  content: React.ReactNode;
}

const KEY_NUMBERS: KeyNumberItem[] = [
  {
    badge: '16',
    content: (
      <>
        Đủ 16 tuổi đến dưới 18 tuổi: chỉ được điều khiển{' '}
        <strong className="text-slate-900 dark:text-white">xe gắn máy</strong> (&lt; 50 cm³ hoặc công suất điện &le; 4 kW).
      </>
    ),
  },
  {
    badge: '18',
    content: (
      <>
        Đủ 18 tuổi: được cấp GPLX mô tô hạng <strong className="text-slate-900 dark:text-white">A1</strong> (và hạng{' '}
        <strong className="text-slate-900 dark:text-white">A, B</strong>) theo quy định.
      </>
    ),
  },
  {
    badge: '125',
    content: (
      <>
        A1: mô tô hai bánh đến <strong className="text-slate-900 dark:text-white">125 cm³</strong> hoặc động cơ điện
        đến <strong className="text-slate-900 dark:text-white">11 kW</strong>; không điều khiển mô tô ba bánh.
      </>
    ),
  },
  {
    badge: 'A',
    content: (
      <>
        Hạng A: được điều khiển mô tô hai bánh trên{' '}
        <strong className="text-slate-900 dark:text-white">125 cm³ / trên 11 kW</strong> và các xe thuộc hạng A1.
      </>
    ),
  },
  {
    badge: '12',
    content: (
      <>
        GPLX có <strong className="text-slate-900 dark:text-white">12 điểm</strong>; nếu chưa bị trừ hết điểm và 12
        tháng không bị trừ thêm thì được phục hồi đủ 12 điểm. (Trừ hết 12 điểm: chờ ít nhất{' '}
        <strong className="text-slate-900 dark:text-white">06 tháng</strong> và thi kiểm tra lại kiến thức).
      </>
    ),
  },
  {
    badge: '6',
    content: (
      <>
        Tốc độ mô tô trong khu đông dân cư: đường đôi / đường một chiều từ 2 làn xe cơ giới:{' '}
        <strong className="text-slate-900 dark:text-white">60 km/h</strong>; đường hai chiều / đường một chiều 1 làn xe
        cơ giới: <strong className="text-slate-900 dark:text-white">50 km/h</strong>.
      </>
    ),
  },
  {
    badge: '7',
    content: (
      <>
        Ngoài khu đông dân cư: đường đôi / đường một chiều từ 2 làn xe cơ giới:{' '}
        <strong className="text-slate-900 dark:text-white">70 km/h</strong>; đường hai chiều / đường một chiều 1 làn xe
        cơ giới: <strong className="text-slate-900 dark:text-white">60 km/h</strong>.
      </>
    ),
  },
  {
    badge: '5',
    content: (
      <>
        Dừng chờ tàu hỏa tại đường ngang không rào chắn: dừng trước vạch dừng và cách ray ngoài cùng
        tối thiểu <strong className="text-slate-900 dark:text-white">5 mét</strong>.
      </>
    ),
  },
  {
    badge: '0',
    content: (
      <>
        Nồng độ cồn: <strong className="text-slate-900 dark:text-white">Nghiêm cấm tuyệt đối (0 mg/L)</strong> khi điều
        khiển ô tô, mô tô, xe gắn máy, xe đạp tham gia giao thông.
      </>
    ),
  },
  {
    badge: '22h',
    content: (
      <>
        Trong khu đông dân cư từ <strong className="text-slate-900 dark:text-white">22:00 đến 05:00 sáng</strong>: không
        được bấm còi; khi xin vượt chỉ báo hiệu bằng đèn.
      </>
    ),
  },
];

const CONFUSING_SIGN_PAIRS = [
  {
    title: 'Đường đôi vs Kết thúc đường đôi',
    left: { code: 'W.235', name: 'Bắt đầu đường đôi', img: './images/signs/W_235.png', note: 'Cục dải phân cách nằm ở PHÍA TRÊN.' },
    right: { code: 'W.236', name: 'Kết thúc đường đôi', img: './images/signs/W_236.png', note: 'Cục dải phân cách nằm ở PHÍA DƯỚI.' },
  },
  {
    title: 'Giao đường KHÔNG ưu tiên vs Giao đường ƯU TIÊN',
    left: { code: 'W.207a', name: 'Giao với đường không ưu tiên', img: './images/signs/W_207a.png', note: 'Mũi tên to đâm thẳng (mình đang trên đường ưu tiên).' },
    right: { code: 'W.208', name: 'Giao với đường ưu tiên', img: './images/signs/W_208.png', note: 'Tam giác ngược duy nhất -> phải nhường đường.' },
  },
  {
    title: 'Đường hai chiều vs Giao với đường hai chiều',
    left: { code: 'W.204', name: 'Đường hai chiều', img: './images/signs/W_204.png', note: 'Hai mũi tên ĐỨNG ngược chiều nhau.' },
    right: { code: 'W.234', name: 'Giao nhau với đường hai chiều', img: './images/signs/W_234.png', note: 'Hai mũi tên NẰM NGANG ngược chiều nhau.' },
  },
  {
    title: 'Tốc độ TỐI ĐA vs Tốc độ TỐI THIỂU',
    left: { code: 'P.127', name: 'Tốc độ tối đa 50 km/h', img: './images/signs/P_127.png', note: 'Tròn trắng viền ĐỎ: không được chạy vượt quá.' },
    right: { code: 'R.306', name: 'Tốc độ tối thiểu 60 km/h', img: './images/signs/R_306.png', note: 'Tròn XANH số trắng: không được chạy chậm hơn.' },
  },
  {
    title: 'Đi thẳng phải theo vs Đường một chiều',
    left: { code: 'R.301a', name: 'Hướng đi thẳng phải theo', img: './images/signs/R_301a.png', note: 'Hình TRÒN nền xanh -> hiệu lệnh bắt buộc đi thẳng.' },
    right: { code: 'I.407a', name: 'Đường một chiều', img: './images/signs/I_407a.png', note: 'Hình VUÔNG nền xanh -> chỉ dẫn đường một chiều.' },
  },
  {
    title: 'Cấm rẽ trái vs Cấm quay đầu xe',
    left: { code: 'P.123a', name: 'Cấm rẽ trái', img: './images/signs/P_123a.png', note: 'Cấm rẽ trái nhưng VẪN ĐƯỢC quay đầu xe.' },
    right: { code: 'P.124a', name: 'Cấm quay đầu xe', img: './images/signs/P_124a.png', note: 'Cấm quay đầu xe nhưng VẪN ĐƯỢC rẽ trái.' },
  },
];

function formatScaleLabel(scale: number): string {
  if (scale === 100) return 'Cỡ Mặc định';
  if (scale < 100) return `Cỡ Nhỏ ${scale}%`;
  if (scale <= 115) return `Cỡ Lớn ${scale}%`;
  return `Cỡ Rất lớn ${scale}%`;
}

export const CheatSheetView: React.FC<CheatSheetViewProps> = ({ onJumpToStudy }) => {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const { bank, config, questions } = useActiveBank();
  const fontScale = settings.cheatSheetFontScale ?? 100;

  const setFontScale = (next: number) => {
    const clamped = Math.min(140, Math.max(85, next));
    updateSettings({ cheatSheetFontScale: clamped });
  };

  return (
    <div className="max-w-4xl mx-auto pb-28 space-y-6">
      {/* Main Coral Header matching 476.jpg */}
      <div className="space-y-2 px-1">
        <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-rose-500 dark:text-[#F4A29E]">
          GHI NHỚ NHANH {questions.length} CÂU ({config.label.toUpperCase()})
        </h2>
        <div className="flex items-center gap-2 text-base sm:text-lg font-bold text-sky-600 dark:text-[#60A5FA]">
          <Target className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>Mốc số phải nhớ</span>
        </div>
      </div>

      {/* Scalable Content Container */}
      <div
        className="space-y-6"
        style={{ fontSize: `${fontScale}%` }}
      >
        {/* 2-Column Key Numbers Card matching 476.jpg */}
        <section className="rounded-2xl bg-white dark:bg-[#161E2E] border border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10 shadow-sm dark:shadow-lg">
          {KEY_NUMBERS.map((item) => (
            <div
              key={item.badge}
              className="flex items-start gap-3 sm:gap-4 px-4 sm:px-6 py-4"
            >
              <div className="w-14 sm:w-16 shrink-0 text-center font-extrabold text-[1.3em] text-sky-600 dark:text-[#60A5FA] tabular-nums leading-tight pt-0.5">
                {item.badge}
              </div>
              <p className="flex-1 text-[0.95em] text-slate-700 dark:text-slate-200 leading-relaxed">
                {item.content}
              </p>
            </div>
          ))}
        </section>

        {/* Quy tắc giải sa hình 5 bước */}
        <section className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <GitMerge className="w-5 h-5 text-pink-500 dark:text-pink-400 shrink-0" />
            <h3 className="text-[1.05em] font-bold text-slate-900 dark:text-white">
              Quy tắc giải sa hình 5 bước (&ldquo;Nhất chớm – Nhì ưu – Tam đường – Tứ hướng&rdquo;)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {[
              {
                step: 'Bước 1',
                title: 'NHẤT CHỚM',
                color: 'border-sky-400/50 bg-sky-500/10 text-sky-700 dark:text-sky-300',
                desc: 'Xe nào đã chớm qua vạch dừng / vào trong ngã tư trước thì đi trước.',
              },
              {
                step: 'Bước 2',
                title: 'NHÌ ƯU',
                color: 'border-red-400/50 bg-red-500/10 text-red-700 dark:text-red-300',
                desc: 'Hỏa (Chữa cháy) → Quân sự → Công an → Cứu thương.',
              },
              {
                step: 'Bước 3',
                title: 'TAM ĐƯỜNG',
                color: 'border-amber-400/50 bg-amber-500/10 text-amber-700 dark:text-amber-300',
                desc: 'Xe trên đường ưu tiên (W.207 / I.401) đi trước biển nhường W.208.',
              },
              {
                step: 'Bước 4',
                title: 'TỨ BÊN PHẢI',
                color: 'border-emerald-400/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
                desc: 'Cùng cấp không vòng xuyến -> bên phải trống đi trước. Có vòng xuyến -> nhường trái.',
              },
              {
                step: 'Bước 5',
                title: 'NGŨ HƯỚNG',
                color: 'border-violet-400/50 bg-violet-500/10 text-violet-700 dark:text-violet-300',
                desc: 'Cùng quyền -> Rẽ phải đi trước → Đi thẳng → Rẽ trái đi sau cùng.',
              },
            ].map((s) => (
              <div key={s.step} className={`rounded-xl border p-3.5 space-y-1.5 ${s.color}`}>
                <div className="text-[0.75em] font-bold uppercase opacity-80">{s.step}</div>
                <div className="text-[0.9em] font-extrabold">{s.title}</div>
                <p className="text-[0.82em] text-slate-700 dark:text-slate-200 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Nhóm 20 câu điểm liệt */}
        <section className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0" />
            <h3 className="text-[1.05em] font-bold text-slate-900 dark:text-white">
              Mẹo nhận diện nhanh {config.criticalTotal} câu điểm liệt ({bank === 'oto600' ? 'bộ 600 câu' : '14–21, 23, 39–40, 43–44, 49–51, 54, 56–58'})
            </h3>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[0.9em] text-slate-700 dark:text-slate-200">
            <li className="p-3 rounded-xl bg-red-500/10 border border-red-500/25">
              • Thấy đáp án chứa cụm <strong className="text-slate-900 dark:text-white">&ldquo;Bị nghiêm cấm&rdquo;</strong>,{' '}
              <strong className="text-slate-900 dark:text-white">&ldquo;Không được phép&rdquo;</strong>,{' '}
              <strong className="text-slate-900 dark:text-white">&ldquo;Không được vượt&rdquo;</strong> → chọn ngay!
            </li>
            <li className="p-3 rounded-xl bg-red-500/10 border border-red-500/25">
              • Câu hỏi rượu bia: chọn <strong className="text-slate-900 dark:text-white">&ldquo;Người điều khiển&rdquo;</strong> (câu 19 không cấm người ngồi sau).
            </li>
            <li className="p-3 rounded-xl bg-red-500/10 border border-red-500/25">
              • Giao xe cho người chưa đủ tuổi / không GPLX / hết 12 điểm → <strong className="text-slate-900 dark:text-white">Cả ba ý trên</strong>.
            </li>
            <li className="p-3 rounded-xl bg-red-500/10 border border-red-500/25">
              • Đội mũ bảo hiểm: bắt buộc <strong className="text-slate-900 dark:text-white">cả người lái và người ngồi sau</strong> + cài quai đúng quy cách.
            </li>
          </ul>
          <button
            type="button"
            onClick={() => onJumpToStudy({ chapterId: 'critical' })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs sm:text-sm transition"
          >
            <ShieldAlert className="w-4 h-4" />
            Mở ôn ngay {config.criticalTotal} câu điểm liệt
          </button>
        </section>

        {/* Cặp biển báo dễ nhầm lẫn */}
        <section className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0" />
            <h3 className="text-[1.05em] font-bold text-slate-900 dark:text-white">
              So sánh trực quan các cặp biển báo dễ nhầm nhất
            </h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {CONFUSING_SIGN_PAIRS.map((pair) => (
              <div
                key={pair.title}
                className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 p-4 space-y-3"
              >
                <div className="text-[0.9em] font-bold text-amber-600 dark:text-amber-300">{pair.title}</div>
                <div className="grid grid-cols-2 gap-3">
                  {[pair.left, pair.right].map((item) => (
                    <div
                      key={item.code}
                      className="rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-white/10 p-3 flex flex-col items-center text-center gap-2"
                    >
                      <div className="bg-white rounded-lg p-2 h-24 w-full flex items-center justify-center border border-slate-200 dark:border-transparent">
                        <img
                          src={resolveAssetUrl(item.img)}
                          alt={item.name}
                          className="max-h-20 object-contain"
                        />
                      </div>
                      <span className="text-[0.75em] font-extrabold text-sky-600 dark:text-sky-400">{item.code}</span>
                      <div className="text-[0.82em] font-bold text-slate-900 dark:text-white">{item.name}</div>
                      <p className="text-[0.75em] text-slate-500 dark:text-slate-400 leading-snug">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Bottom Font Size Control Bar matching 476.jpg */}
      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-white/15 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFontScale(fontScale + 15)}
              disabled={fontScale >= 140}
              className="p-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-800 dark:text-slate-100 transition"
              title="Phóng to cỡ chữ (+15%)"
              aria-label="Phóng to cỡ chữ"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setFontScale(fontScale - 15)}
              disabled={fontScale <= 85}
              className="p-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-800 dark:text-slate-100 transition"
              title="Thu nhỏ cỡ chữ (-15%)"
              aria-label="Thu nhỏ cỡ chữ"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFontScale(100)}
            className="px-4 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold text-slate-800 dark:text-slate-200 transition"
            title="Nhấn để đặt lại cỡ chữ mặc định (100%)"
          >
            {formatScaleLabel(fontScale)}
          </button>

          <div className="text-xs text-slate-400 hidden sm:block">
            Nhấn nhãn để đặt lại 100%
          </div>
        </div>
      </div>
    </div>
  );
};
