import React, { useEffect, useState } from 'react';
import { ImageOff, RotateCcw, ZoomIn } from 'lucide-react';
import { ImageLightbox } from './ImageLightbox';
import { resolveAssetUrl } from '../utils/assets';

interface QuestionImageFrameProps {
  src: string;
  alt: string;
  caption?: string;
  nextImageSrc?: string;
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
}

export const QuestionImageFrame: React.FC<QuestionImageFrameProps> = ({
  src,
  alt,
  caption,
  nextImageSrc,
  externalOpen,
  onExternalOpenChange,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = onExternalOpenChange || setInternalOpen;

  useEffect(() => {
    setLoadFailed(false);
    setRetryTick(0);
  }, [src]);

  // Smart preload of the next question's image for instant arrow-key navigation
  useEffect(() => {
    if (!nextImageSrc) return;
    const preloader = new Image();
    preloader.src = resolveAssetUrl(nextImageSrc);
  }, [nextImageSrc]);

  const resolvedSrc = resolveAssetUrl(src);

  return (
    <>
      <div className="relative group my-3 flex justify-center">
        {loadFailed ? (
          <div className="w-full max-w-[660px] rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-dashed border-slate-300 dark:border-white/15 px-6 py-8 flex flex-col items-center justify-center gap-2.5 text-center">
            <ImageOff className="w-7 h-7 text-slate-400" />
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
              Không thể tải hình minh họa cho câu hỏi này.
            </p>
            <button
              type="button"
              onClick={() => {
                setLoadFailed(false);
                setRetryTick((t) => t + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-sky-700 dark:text-sky-300 text-xs font-bold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Thử tải lại ảnh
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative w-full max-w-[660px] bg-white rounded-xl pt-3.5 px-4 pb-2 shadow-lg border border-slate-300 dark:border-white/25 hover:border-sky-500 dark:hover:border-sky-400/70 transition cursor-zoom-in flex flex-col items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-sky-400"
            title="Nhấn hoặc bấm phím Z để phóng to ảnh"
          >
            <img
              key={`${resolvedSrc}-${retryTick}`}
              src={resolvedSrc}
              alt={alt}
              decoding="async"
              onError={() => setLoadFailed(true)}
              className="w-auto max-w-full max-h-[300px] xl:max-h-[350px] object-contain mx-auto select-none"
            />
            <div className="w-full flex justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 text-slate-100 text-[11px] font-semibold px-2.5 py-1 shadow-sm group-hover:bg-sky-600 group-hover:text-white transition">
                <ZoomIn className="w-3.5 h-3.5 text-sky-400 group-hover:text-white" />
                Phóng to (Z)
              </span>
            </div>
          </button>
        )}
      </div>

      {isOpen && !loadFailed && (
        <ImageLightbox
          src={resolvedSrc}
          alt={alt}
          caption={caption}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};
