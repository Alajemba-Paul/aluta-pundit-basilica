import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePreferences';

/** Inline terminal status bar that types itself out once when entering viewport */
export function TerminalStatusBar({
  command,
  status = 'ok',
}: {
  command: string;
  status?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reducedMotion = usePrefersReducedMotion();
  const [typed, setTyped] = useState(reducedMotion ? command : '');
  const [done, setDone] = useState(reducedMotion);

  useEffect(() => {
    if (!inView) return;
    if (reducedMotion) {
      setTyped(command);
      setDone(true);
      return;
    }
    let idx = 0;
    const id = window.setInterval(() => {
      idx += 1;
      setTyped(command.slice(0, idx));
      if (idx >= command.length) {
        window.clearInterval(id);
        setDone(true);
      }
    }, 24);
    return () => window.clearInterval(id);
  }, [inView, command, reducedMotion]);

  return (
    <div
      ref={ref}
      className="obsidian-card mb-5 flex items-center justify-between gap-2 overflow-hidden rounded-md px-3 py-2 font-mono text-[11px] sm:text-xs"
    >
      <div className="flex min-w-0 items-center gap-1.5 truncate">
        <span className="shrink-0 text-[#D4AF37]">paul@basilica:~$</span>
        <span className="truncate text-[var(--text-primary)]">{typed}</span>
        {!done && (
          <span
            aria-hidden="true"
            className="terminal-caret inline-block h-3.5 w-1.5 shrink-0 bg-[#E0533C]"
          />
        )}
      </div>
      {done && (
        <span className="hidden shrink-0 items-center gap-1.5 text-[10px] text-[#34D399] sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
          {status}
        </span>
      )}
    </div>
  );
}

/** Interactive filter strip with Framer Motion layoutId sliding indicator */
export function FilterStrip<T extends string>({
  items,
  active,
  layoutGroup,
  onChange,
}: {
  items: T[];
  active: T;
  layoutGroup: string;
  onChange: (value: T) => void;
}) {
  return (
    <div className="no-scrollbar mb-6 flex max-w-full items-center gap-1 overflow-x-auto pb-1">
      {items.map((item) => {
        const isActive = active === item;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={`press-97 relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isActive
                ? 'text-[#0A0B0E]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutGroup}
                transition={{ duration: 0.22, ease: [0.65, 0, 0.35, 1] }}
                className="absolute inset-0 -z-10 rounded-full bg-[#D4AF37]"
              />
            )}
            {item}
          </button>
        );
      })}
    </div>
  );
}
