import React, { useEffect, useRef, useState } from 'react';
import { Download, Moon, RotateCcw, Settings, Sun, Upload, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const { settings, updateSettings, resetProgress, exportProgressJson, importProgressJson } =
    useAppStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      setStatusMsg(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const currentTheme = settings.theme ?? 'dark';

  const handleExport = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    const clsSlug = (settings.licenseClass ?? 'A').toLowerCase();
    a.href = url;
    a.download = `tien-do-gplx-${clsSlug}-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ ok: true, text: 'Đã xuất file JSON sao lưu tiến độ thành công.' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setStatusMsg({ ok: false, text: 'Tệp JSON vượt quá kích thước cho phép (tối đa 5MB).' });
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const res = importProgressJson(String(reader.result || ''));
      if (res.ok) {
        setStatusMsg({ ok: true, text: 'Đã khôi phục tiến độ từ tệp JSON!' });
      } else {
        setStatusMsg({ ok: false, text: res.error || 'Nhập JSON thất bại.' });
      }
    };
    reader.onerror = () => {
      setStatusMsg({ ok: false, text: 'Không thể đọc tệp từ thiết bị. Vui lòng thử lại.' });
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleReset = () => {
    resetProgress();
    setConfirmReset(false);
    setStatusMsg({ ok: true, text: 'Đã đặt lại toàn bộ tiến độ học và lịch sử thi thử.' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg glass-card rounded-2xl p-6 space-y-5 border border-slate-200 dark:border-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Cài đặt &amp; Sao lưu dữ liệu
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng cài đặt"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme Selection */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Giao diện hiển thị
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-bold transition ${
                currentTheme === 'light'
                  ? 'bg-sky-500/15 border-sky-500 text-sky-700'
                  : 'bg-slate-100 dark:bg-slate-900/70 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-500" />
              Giao diện Sáng
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-bold transition ${
                currentTheme === 'dark'
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                  : 'bg-slate-100 dark:bg-slate-900/70 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="w-4 h-4 text-sky-400" />
              Giao diện Tối
            </button>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-3">
          <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Tự chuyển câu sau khi chọn đúng
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Trong chế độ Học tập, tự động sang câu kế tiếp sau 0.65 giây khi trả lời đúng.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoAdvanceOnCorrect}
              onChange={(e) => updateSettings({ autoAdvanceOnCorrect: e.target.checked })}
              className="w-5 h-5 accent-sky-500 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Hiển thị gợi ý phím tắt
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Hiện thanh phím tắt nhanh [1-4], [←/→], [Z], [B] dưới khung câu hỏi.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.showKeyboardHints}
              onChange={(e) => updateSettings({ showKeyboardHints: e.target.checked })}
              className="w-5 h-5 accent-sky-500 rounded cursor-pointer"
            />
          </label>
        </div>

        {/* Export / Import */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sao lưu &amp; Khôi phục (.json)
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-sky-700 dark:text-sky-300 text-sm font-semibold transition"
            >
              <Download className="w-4 h-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-sm font-semibold transition"
            >
              <Upload className="w-4 h-4" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Reset Progress */}
        <div className="pt-3 border-t border-slate-200 dark:border-white/10">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-red-600 dark:text-red-300 text-sm font-semibold transition"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt lại toàn bộ tiến độ học &amp; thi thử
            </button>
          ) : (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 space-y-3">
              <p className="text-xs text-red-700 dark:text-red-200 leading-relaxed">
                Xác nhận xóa toàn bộ đáp án đã làm, danh sách câu hay sai, đánh dấu và lịch sử thi thử?
              </p>
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-bold text-white"
                >
                  Xóa tiến độ
                </button>
              </div>
            </div>
          )}
        </div>

        {statusMsg && (
          <div
            className={`text-xs px-3 py-2 rounded-lg border ${
              statusMsg.ok
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-200'
                : 'bg-red-500/15 border-red-500/35 text-red-700 dark:text-red-200'
            }`}
          >
            {statusMsg.text}
          </div>
        )}
      </div>
    </div>
  );
};
