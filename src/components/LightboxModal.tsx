import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface LightboxModalProps {
  src: string | null;
  caption?: string;
  onClose: () => void;
}

export function LightboxModal({ src, caption, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [src, onClose]);

  return (
    <AnimatePresence>
      {src && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="press-97 absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <motion.figure
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] } }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] max-w-4xl flex-col items-center"
          >
            <img
              src={src}
              alt={caption ?? 'Preview'}
              className="max-h-[78dvh] w-auto rounded-md object-contain shadow-2xl"
            />
            {caption && (
              <figcaption className="mt-3 max-w-xl text-center text-xs text-[#9C9A95]">
                {caption}
              </figcaption>
            )}
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
