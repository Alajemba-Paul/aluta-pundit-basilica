import { useRef, useState } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';

interface PullChainProps {
  lit: boolean;
  onPull: () => void;
  variant: 'dark-room' | 'board';
  reducedMotion: boolean;
}

/**
 * Interactive beaded pull-chain with brass tassel hanging from the overhead fixture.
 * Drag downward past 18px (or click/tap) to yank with spring rebound (420 / 18).
 */
export function PullChain({ lit, onPull, variant, reducedMotion }: PullChainProps) {
  const pullY = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const didDragRef = useRef(false);

  const triggerYank = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (!reducedMotion) {
      animate(pullY, 34, {
        duration: 0.08,
        onComplete: () => {
          animate(pullY, 0, {
            type: 'spring',
            stiffness: 420,
            damping: 18,
          });
        },
      });
    }
    onPull();
  };

  if (variant === 'dark-room') {
    return (
      <div className="fixed inset-0 z-[90] flex flex-col items-center justify-start bg-black">
        {/* Softly illuminated tip of the overhead pull-chain */}
        <motion.button
          type="button"
          aria-label="Pull to turn on the light"
          onClick={triggerYank}
          onPanStart={() => {
            setDragging(true);
            didDragRef.current = false;
          }}
          onPan={(_, info) => {
            if (Math.abs(info.offset.y) > 6) {
              didDragRef.current = true;
            }
            if (info.offset.y > 0) {
              pullY.set(Math.min(58, info.offset.y * 0.85));
            }
          }}
          onPanEnd={(_, info) => {
            setDragging(false);
            if (info.offset.y > 18) {
              onPull();
            }
            animate(pullY, 0, {
              type: 'spring',
              stiffness: 420,
              damping: 18,
            });
          }}
          style={{ y: pullY }}
          className="group relative flex touch-none flex-col items-center px-6 pt-0 focus:outline-none"
        >
          {/* Hanging cord/beaded chain from top edge */}
          <span
            aria-hidden="true"
            className="block h-[36vh] min-h-[150px] w-[2px] bg-gradient-to-b from-[#171412] via-[#4A3F32] to-[#B08E3B]"
          />
          {/* Beaded chain links near tip */}
          <span className="-mt-10 flex flex-col items-center gap-[3px]" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="h-[4px] w-[4px] rounded-full bg-[#C9A646]"
                style={{ opacity: 0.3 + i * 0.16 }}
              />
            ))}
          </span>
          {/* Softly glowing brass tassel */}
          <span
            aria-hidden="true"
            className="mt-0.5 block h-8 w-3.5 rounded-b-full rounded-t-[3px] border border-[#FDE68A]/55 bg-gradient-to-b from-[#E5C158] via-[#B58927] to-[#6E5015]"
            style={{
              boxShadow:
                '0 0 22px rgba(253, 230, 138, 0.52), 0 0 56px rgba(212, 175, 55, 0.25)',
            }}
          />
          {/* Quiet hint label */}
          <span
            className={[
              'mt-5 font-mono text-[12px] tracking-[0.08em] text-[#D8CCB7] transition-opacity duration-200',
              dragging ? 'opacity-100' : 'opacity-85',
            ].join(' ')}
          >
            Pull to turn on the light
          </span>
        </motion.button>
      </div>
    );
  }

  // Board-mounted interactive pull-chain beside the overhead tungsten bulb
  return (
    <motion.button
      type="button"
      aria-label={lit ? 'Pull chain to turn off light' : 'Pull chain to turn on light'}
      title={lit ? 'Pull to dim the room' : 'Pull to turn on the light'}
      onClick={(e) => {
        e.stopPropagation();
        triggerYank();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onPanStart={() => {
        didDragRef.current = false;
      }}
      onPan={(_, info) => {
        if (Math.abs(info.offset.y) > 6) {
          didDragRef.current = true;
        }
        if (info.offset.y > 0) {
          pullY.set(Math.min(44, info.offset.y * 0.8));
        }
      }}
      onPanEnd={(_, info) => {
        if (info.offset.y > 16) onPull();
        animate(pullY, 0, {
          type: 'spring',
          stiffness: 420,
          damping: 18,
        });
      }}
      style={{ y: pullY }}
      className="pointer-events-auto flex touch-none flex-col items-center px-5 pb-3 focus:outline-none"
    >
      <span className="flex flex-col items-center gap-[3px]" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="h-[3.5px] w-[3.5px] rounded-full bg-[#C9A646]/85 shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
          />
        ))}
      </span>
      <span
        aria-hidden="true"
        className="mt-0.5 block h-5 w-2.5 rounded-b-full rounded-t-[2px] border border-[#FDE68A]/65 bg-gradient-to-b from-[#E5C158] via-[#B58927] to-[#6E5015]"
        style={{
          boxShadow: '0 0 10px rgba(253, 230, 138, 0.45)',
        }}
      />
    </motion.button>
  );
}
