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
          className="glass-surface fixed bottom-24 left-1/2 z-[70] flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-wide text-[var(--text-primary)]"
        >
          <Check className="h-3.5 w-3.5 text-imperial-gold" />
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
