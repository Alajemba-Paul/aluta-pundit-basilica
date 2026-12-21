import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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

  return (
    <AnimatePresence>
      {lightbox && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          onClick={closeLightbox}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close preview"
            className="press-scale absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <motion.figure
            initial={{ opacity: 0, transform: 'scale(0.95)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            exit={{ opacity: 0, transform: 'scale(0.95)' }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] max-w-4xl flex-col items-center"
          >
            <img
              src={lightbox.src}
              alt={lightbox.caption ?? 'Exhibit image'}
              className="max-h-[78dvh] w-auto rounded-lg border border-imperial-gold/40 object-contain shadow-2xl"
            />
            {lightbox.caption && (
              <figcaption className="mt-3 max-w-2xl text-center font-serif text-sm italic text-[#F5EFE2]/85">
                {lightbox.caption}
              </figcaption>
            )}
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
