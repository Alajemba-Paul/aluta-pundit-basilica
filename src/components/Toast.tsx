import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';

export function Toast() {
  const toastMessage = useMuseumStore((s) => s.toastMessage);

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, transform: 'translate(-50%, 16px) scale(0.96)' }}
          animate={{ opacity: 1, transform: 'translate(-50%, 0px) scale(1)' }}
          exit={{ opacity: 0, transform: 'translate(-50%, 8px) scale(0.96)' }}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          role="status"
          aria-live="polite"
          className="glass-surface fixed bottom-24 left-1/2 z-[60] flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-wide text-[#1F1B16] dark:text-[#F5EFE2]"
        >
          <Check className="h-3.5 w-3.5 text-imperial-deep dark:text-imperial-bright" />
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
