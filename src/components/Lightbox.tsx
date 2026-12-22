import { useEffect } from 'react';
import { X } from 'lucide-react';

interface LightboxProps {
  image: { src: string; caption?: string } | null;
  onClose: () => void;
}

export function Lightbox({ image, onClose }: LightboxProps) {
  useEffect(() => {
    if (!image) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0A0B0E]/92 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="ctrl-press ctrl-hover pin-card absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-[#F4F1EC]"
      >
        <X className="h-4 w-4" strokeWidth={1.75} />
      </button>

      <figure
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88dvh] max-w-4xl flex-col items-center"
      >
        <img
          src={image.src}
          alt={image.caption ?? 'Exhibit'}
          loading="eager"
          className="max-h-[78dvh] w-auto rounded-[10px] border border-[rgba(255,255,255,0.14)] object-contain"
        />
        {image.caption && (
          <figcaption className="mt-3 max-w-2xl text-center text-xs text-[#9C9A95]">
            {image.caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}
