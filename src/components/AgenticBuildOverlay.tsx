import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePreferences';

interface AgentConfig {
  id: string;
  label: string;
  color: string;
  /** Keyframe waypoints as % of viewport [x, y] */
  points: [number, number][];
}

const AGENTS: AgentConfig[] = [
  {
    id: 'layout-agent',
    label: 'layout-agent',
    color: '#E0533C',
    points: [
      [14, 18],
      [68, 22],
      [26, 52],
      [82, 86],
    ],
  },
  {
    id: 'copy-agent',
    label: 'copy-agent',
    color: '#D4AF37',
    points: [
      [78, 16],
      [24, 34],
      [64, 58],
      [86, 90],
    ],
  },
  {
    id: 'verify-agent',
    label: 'verify-agent',
    color: '#9C9A95',
    points: [
      [50, 74],
      [18, 62],
      [74, 38],
      [90, 92],
    ],
  },
];

/** Sample a point along a 32px-curved quadratic arc between keyframes */
function buildArcPath(points: [number, number][]) {
  const xs: string[] = [];
  const ys: string[] = [];
  const stepsPerSeg = 6;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const dir = i % 2 === 0 ? 1 : -1;
    // Perpendicular subtle 32px-equivalent curved control offset
    const cx = (x0 + x1) / 2 + dir * 4.5;
    const cy = (y0 + y1) / 2 - dir * 5.2;
    for (let s = 0; s < stepsPerSeg; s++) {
      const t = s / stepsPerSeg;
      const omt = 1 - t;
      const x = omt * omt * x0 + 2 * omt * t * cx + t * t * x1;
      const y = omt * omt * y0 + 2 * omt * t * cy + t * t * y1;
      xs.push(`${x.toFixed(2)}vw`);
      ys.push(`${y.toFixed(2)}vh`);
    }
  }
  const last = points[points.length - 1];
  xs.push(`${last[0]}vw`);
  ys.push(`${last[1]}vh`);
  return { xs, ys };
}

function AgentCursor({ agent }: { agent: AgentConfig }) {
  const { xs, ys } = buildArcPath(agent.points);

  return (
    <motion.div
      initial={{ x: xs[0], y: ys[0], opacity: 0, scale: 0.9 }}
      animate={{
        x: xs,
        y: ys,
        opacity: [0, 1, 1, 1, 0],
        scale: [0.92, 1, 1, 0.95],
      }}
      transition={{
        duration: 2.35,
        ease: [0.65, 0, 0.35, 1],
      }}
      className="pointer-events-none fixed left-0 top-0 z-[70] flex items-center gap-1.5"
    >
      <svg
        width="14"
        height="16"
        viewBox="0 0 14 16"
        fill="none"
        className="drop-shadow-md"
        aria-hidden="true"
      >
        <path
          d="M1 1L12.5 7.2L6.8 8.8L4.6 14.5L1 1Z"
          fill={agent.color}
          stroke="#0A0A0B"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-[#0A0A0B]"
        style={{ backgroundColor: agent.color }}
      >
        {agent.label}
      </span>
    </motion.div>
  );
}

interface AgenticBuildOverlayProps {
  active: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export function AgenticBuildOverlay({
  active,
  onComplete,
  onSkip,
}: AgenticBuildOverlayProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      setProgress(100);
      onComplete();
      return;
    }
    setProgress(0);
    const start = performance.now();
    const duration = 2500;
    let raf = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [active, reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {active && !reducedMotion && (
        <>
          {/* Ultra-faint blueprint grid during assembly phase only */}
          <motion.div
            key="bp-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="blueprint-grid pointer-events-none fixed inset-0 z-[55]"
          />

          {/* 3 animated multi-agent cursors moving along curved arcs */}
          {AGENTS.map((agent) => (
            <AgentCursor key={agent.id} agent={agent} />
          ))}

          {/* Tiny live build telemetry pill + Skip control */}
          <motion.div
            key="bp-status"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="safe-bottom fixed bottom-5 left-1/2 z-[75] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#121215]/95 px-4 py-2 text-[11px] text-[#F4F1EC] shadow-xl backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#E0533C]" />
            <span className="font-mono tabular-nums text-[#9C9A95]">
              assembling · {progress}%
            </span>
            <button
              type="button"
              onClick={onSkip}
              className="press-97 ml-1 font-medium text-[#F4F1EC] underline-offset-2 hover:underline"
            >
              Skip
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
