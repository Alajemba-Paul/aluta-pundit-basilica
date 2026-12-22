import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';

export function ToastBanner({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] } }}
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#141210] px-4 py-2 text-xs font-medium text-[#F6F4EF] shadow-xl dark:bg-[#F4F1EC] dark:text-[#0A0A0B]"
        >
          <Check className="h-3.5 w-3.5" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
