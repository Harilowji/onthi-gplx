import React, { useEffect, useState } from 'react';
import { ZoomIn } from 'lucide-react';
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
  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = onExternalOpenChange || setInternalOpen;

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
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative w-full max-w-[660px] bg-white rounded-xl pt-3.5 px-4 pb-2 shadow-lg border border-slate-300 dark:border-white/25 hover:border-sky-500 dark:hover:border-sky-400/70 transition cursor-zoom-in flex flex-col items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-sky-400"
          title="Nhấn hoặc bấm phím Z để phóng to ảnh"
        >
          <img
            src={resolvedSrc}
            alt={alt}
            className="w-auto max-w-full max-h-[300px] xl:max-h-[350px] object-contain mx-auto select-none"
          />
          <div className="w-full flex justify-end">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 text-slate-100 text-[11px] font-semibold px-2.5 py-1 shadow-sm group-hover:bg-sky-600 group-hover:text-white transition">
              <ZoomIn className="w-3.5 h-3.5 text-sky-400 group-hover:text-white" />
              Phóng to (Z)
            </span>
          </div>
        </button>
      </div>

      {isOpen && (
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
