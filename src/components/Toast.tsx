import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';

export function Toast() {
  const toastMessage = useMuseumStore((s) => s.toastMessage);

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, transform: 'translate(-50%, 16px) scale(0.95)' }}
          animate={{ opacity: 1, transform: 'translate(-50%, 0px) scale(1)' }}
          exit={{ opacity: 0, transform: 'translate(-50%, 8px) scale(0.96)' }}
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-[75] flex items-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-[#F4EEE3]/95 px-4 py-2 text-xs font-medium tracking-wide text-[#1B140E] shadow-[0_14px_32px_-10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-xl dark:bg-[#17130F]/95 dark:text-[#F5EFE6] dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(212,175,55,0.22)]"
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15">
            <Check className="h-2.5 w-2.5 text-[#8E6F1A] dark:text-[#D4AF37]" />
          </span>
          <span className="font-serif text-[13px] tracking-wide">{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
