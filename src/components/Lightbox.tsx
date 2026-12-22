import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';

export function Lightbox() {
  const lightbox = useMuseumStore((s) => s.lightbox);
  const closeLightbox = useMuseumStore((s) => s.closeLightbox);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, closeLightbox]);

  if (!lightbox) return null;

  return (
    <div
      onClick={closeLightbox}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/88 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
    >
      <button
        type="button"
        onClick={closeLightbox}
        aria-label="Close preview"
        className="ctrl-press ctrl-hover museum-panel absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-[#F4F1EC]"
      >
        <X className="h-4 w-4" strokeWidth={1.75} />
      </button>

      <figure
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88dvh] max-w-4xl flex-col items-center"
      >
        <img
          src={lightbox.src}
          alt={lightbox.caption ?? 'Exhibit'}
          loading="eager"
          className="max-h-[78dvh] w-auto rounded-[10px] border border-[rgba(244,241,236,0.16)] object-contain"
        />
        {lightbox.caption && (
          <figcaption className="mt-3 max-w-2xl text-center text-xs text-[#A49B8E]">
            {lightbox.caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}
