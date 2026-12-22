import { motion } from 'framer-motion';
import { WINGS } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

export function Minimap() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const viewMode = useMuseumStore((s) => s.viewMode);

  if (viewMode !== '3d') return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      className="glass-surface pointer-events-auto fixed bottom-20 left-3 z-30 hidden h-[118px] w-[118px] rounded-2xl p-2 sm:block md:bottom-auto md:left-auto md:right-5 md:top-[68px]"
      aria-label="Basilica floor plan minimap"
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Floor plan">
        {/* Basilica cruciform outline */}
        <path
          d="M38 10 H62 V38 H90 V62 H62 V90 H38 V62 H10 V38 H38 Z"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
        {/* Central dome circle */}
        <circle
          cx="50"
          cy="50"
          r="15"
          fill="none"
          stroke="#D4AF37"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeDasharray="2 2"
        />

        {/* Interactive wing nodes */}
        {WINGS.map((w) => {
          const [cx, cy] = w.mapPos;
          const active = activeWing === w.id;
          return (
            <g
              key={w.id}
              onClick={() => setActiveWing(w.id)}
              className="cursor-pointer"
            >
              <title>{w.label}</title>
              {active && (
                <circle cx={cx} cy={cy} r="7.5" fill="#D4AF37" fillOpacity="0.22" />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={active ? 4.2 : 3.0}
                fill={active ? '#D4AF37' : 'currentColor'}
                fillOpacity={active ? 1 : 0.45}
              />
            </g>
          );
        })}
      </svg>
    </motion.div>
  );
}
