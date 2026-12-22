import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BIO_PARAGRAPHS } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { playKeyTick } from '../utils/soundEffects';

interface BioTerminalProps {
  open: boolean;
  soundEnabled: boolean;
  onTypingChange?: (typing: boolean) => void;
  onClose: () => void;
}

const SWARM_CURSORS = [
  { id: 'c1', label: 'archivist', color: '#4ADE80', x: [8, 76, 32, 62], y: [14, 24, 58, 82] },
  { id: 'c2', label: 'copy-01', color: '#86EFAC', x: [82, 24, 68, 18], y: [18, 42, 34, 70] },
  { id: 'c3', label: 'verify', color: '#D4AF37', x: [42, 86, 16, 74], y: [78, 52, 22, 44] },
  { id: 'c4', label: 'layout', color: '#E0533C', x: [18, 58, 84, 38], y: [64, 16, 68, 28] },
  { id: 'c5', label: 'index', color: '#38BDF8', x: [70, 14, 48, 82], y: [82, 48, 76, 18] },
  { id: 'c6', label: 'redact', color: '#F59E0B', x: [52, 30, 74, 22], y: [26, 74, 42, 62] },
];

export function BioTerminal({
  open,
  soundEnabled,
  onTypingChange,
  onClose,
}: BioTerminalProps) {
  const reducedMotion = usePrefersReducedMotion();

  const lines = useMemo(
    () => [
      { kind: 'meta' as const, text: '> OPENING FILE // SUBJECT_BIO.LOG' },
      { kind: 'meta' as const, text: '> STATUS: VERIFIED' },
      ...BIO_PARAGRAPHS.map((p) => ({ kind: 'body' as const, text: p })),
    ],
    [],
  );

  const totalChars = useMemo(
    () => lines.reduce((sum, l) => sum + l.text.length, 0),
    [lines],
  );
  const [typedChars, setTypedChars] = useState(0);
  const cancelledRef = useRef(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    cancelledRef.current = false;
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (reducedMotion) {
      setTypedChars(totalChars);
      onTypingChange?.(false);
      return;
    }

    setTypedChars(0);
    onTypingChange?.(true);

    // Assemble & type out the full verbatim Bio cleanly within ~3.6 seconds
    const step = Math.max(4, Math.ceil(totalChars / 155));
    let current = 0;

    const tick = () => {
      if (cancelledRef.current) return;
      current = Math.min(totalChars, current + step);
      setTypedChars(current);
      if (current < totalChars) {
        playKeyTick(soundEnabled);
        timeoutRef.current = window.setTimeout(tick, 22);
      } else {
        timeoutRef.current = null;
        onTypingChange?.(false);
      }
    };

    timeoutRef.current = window.setTimeout(tick, 22);

    return () => {
      cancelledRef.current = true;
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      onTypingChange?.(false);
    };
  }, [open, totalChars, reducedMotion, soundEnabled]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const typingDone = typedChars >= totalChars;

  const skipTyping = () => {
    if (!typingDone) {
      cancelledRef.current = true;
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setTypedChars(totalChars);
      onTypingChange?.(false);
    }
  };

  let remaining = typedChars;
  const rendered = lines.map((line, i) => {
    if (remaining <= 0) return { ...line, shown: '', active: false, index: i };
    const take = Math.min(line.text.length, remaining);
    remaining -= take;
    return {
      ...line,
      shown: line.text.slice(0, take),
      active: !typingDone && remaining === 0,
      index: i,
    };
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Biography"
    >
      <button
        type="button"
        aria-label="Close bio"
        onClick={onClose}
        className="absolute inset-0 bg-black/84"
      />

      <aside
        onClick={skipTyping}
        className="crt-terminal relative z-10 flex max-h-[82dvh] w-full max-w-[540px] flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[rgba(74,222,128,0.26)] bg-[#070C07] px-3.5 py-2.5 font-mono text-[10.5px]">
          <span className="flex items-center gap-2 text-[#22C55E]/90">
            <span>FILE // BIO</span>
            {!typingDone && !reducedMotion && (
              <span className="text-[9.5px] text-[#4ADE80]/80">
                · 6 agents assembling
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="ctrl-press rounded-[2px] border border-[rgba(74,222,128,0.3)] px-2 py-0.5 text-[10px] text-[#4ADE80]"
          >
            [ CLOSE // ESC ]
          </button>
        </div>

        <div className="sheet-scroll relative flex-1 space-y-3.5 p-4 font-mono text-[12.5px] leading-relaxed">
          {/* Compact Agentic Build multi-cursor swarm overlay */}
          {!typingDone && !reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
            >
              {SWARM_CURSORS.map((cursor, idx) => (
                <motion.div
                  key={cursor.id}
                  initial={{
                    left: `${cursor.x[0]}%`,
                    top: `${cursor.y[0]}%`,
                    opacity: 0,
                  }}
                  animate={{
                    left: cursor.x.map((v) => `${v}%`),
                    top: cursor.y.map((v) => `${v}%`),
                    opacity: [0, 0.9, 0.9, 0.4],
                  }}
                  transition={{
                    duration: 3.4,
                    delay: idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute flex items-start gap-1"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 shrink-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
                    fill={cursor.color}
                  >
                    <path d="M1 1l5 13 2-5.5L13.5 6.5 1 1Z" />
                  </svg>
                  <span
                    className="rounded-[2px] px-1 py-0.5 text-[8.5px] font-medium leading-none text-[#050805]"
                    style={{ backgroundColor: cursor.color }}
                  >
                    {cursor.label}
                  </span>
                </motion.div>
              ))}
            </div>
          )}

          {rendered.map((line) => {
            if (!line.shown) return null;
            if (line.kind === 'meta') {
              return (
                <p key={line.index} className="relative z-10 text-[11px] text-[#22C55E]/80">
                  {line.shown}
                  {line.active && <span className="crt-cursor" aria-hidden="true" />}
                </p>
              );
            }
            return (
              <p key={line.index} className="relative z-10 text-[#86EFAC]">
                {line.shown}
                {line.active && <span className="crt-cursor" aria-hidden="true" />}
              </p>
            );
          })}

          {!typingDone && (
            <p className="relative z-10 text-[10px] text-[#22C55E]/55">
              Tap anywhere inside terminal to reveal instantly…
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
