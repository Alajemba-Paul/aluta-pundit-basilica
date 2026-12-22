import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';

/**
 * Entry sequence (2.5–3.2s, fully skippable):
 * - Soft fade from pure black while the camera drifts upward into the dome
 * - No text for the first 1.2s (handled by HUD introComplete gate)
 */
export function Loader() {
  const sceneReady = useMuseumStore((s) => s.sceneReady);
  const introComplete = useMuseumStore((s) => s.introComplete);
  const completeIntro = useMuseumStore((s) => s.completeIntro);
  const reducedMotion = usePrefersReducedMotion();

  const [blackCurten, setBlackCurtain] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setBlackCurtain(false);
      completeIntro();
      return;
    }

    // Soft fade from pure black almost immediately once canvas initializes
    const curtainTimer = window.setTimeout(
      () => setBlackCurtain(false),
      sceneReady ? 350 : 900,
    );

    // Reveal the lower-third stone plaque at ~1.35s so first 1.2s is pure dome awe
    const revealTimer = window.setTimeout(() => {
      completeIntro();
    }, 1350);

    return () => {
      window.clearTimeout(curtainTimer);
      window.clearTimeout(revealTimer);
    };
  }, [sceneReady, reducedMotion, completeIntro]);

  const handleSkip = () => {
    setBlackCurtain(false);
    completeIntro();
  };

  return (
    <>
      <AnimatePresence>
        {blackCurten && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.23, 1, 0.32, 1] }}
            onClick={handleSkip}
            className="fixed inset-0 z-50 cursor-pointer bg-[#0B0908]"
            aria-label="Entering Digital Hagia Sophia"
          />
        )}
      </AnimatePresence>

      {/* Subtle skippable affordance only during the brief no-text awe window */}
      <AnimatePresence>
        {!blackCurten && !introComplete && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            type="button"
            onClick={handleSkip}
            className="safe-bottom fixed bottom-6 right-5 z-40 text-[10px] font-medium uppercase tracking-[0.22em] text-[#D4AF37]"
          >
            Skip
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
