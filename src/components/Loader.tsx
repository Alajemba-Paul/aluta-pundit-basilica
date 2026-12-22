import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMuseumStore } from '../store/useMuseumStore';

export function Loader() {
  const sceneReady = useMuseumStore((s) => s.sceneReady);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const readyTimer = sceneReady
      ? window.setTimeout(() => setVisible(false), 600)
      : undefined;
    const failsafeTimer = window.setTimeout(() => setVisible(false), 2400);

    return () => {
      if (readyTimer) window.clearTimeout(readyTimer);
      window.clearTimeout(failsafeTimer);
    };
  }, [sceneReady]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(4px)' }}
          transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0908] text-[#F5EFE6]"
        >
          <svg
            width="156"
            height="172"
            viewBox="0 0 156 172"
            fill="none"
            className="mb-6"
            aria-hidden="true"
          >
            <path
              d="M22 156V84C22 46 50 18 78 14C106 18 134 46 134 84V156"
              stroke="#D4AF37"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="arch-draw"
            />
            <path
              d="M42 156V88C42 58 60 36 78 32C96 36 114 58 114 88V156"
              stroke="#F0D060"
              strokeOpacity="0.6"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="arch-draw"
            />
            <line
              x1="14"
              y1="156"
              x2="142"
              y2="156"
              stroke="#D4AF37"
              strokeOpacity="0.5"
              strokeWidth="1.5"
            />
            <circle cx="78" cy="64" r="5" fill="#F0D060" className="gold-pulse" />
            <text
              x="78"
              y="118"
              textAnchor="middle"
              fill="#F0D060"
              fontFamily="Cinzel, Georgia, serif"
              fontSize="30"
              fontWeight="600"
              letterSpacing="4"
            >
              PA
            </text>
          </svg>

          <p className="font-display text-sm tracking-[0.32em] text-[#D4AF37]">
            PAUL THE PUNDIT
          </p>
          <p className="mt-2 font-serif text-sm italic text-[#B8AA96]">
            Entering the Digital Hagia Sophia…
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
