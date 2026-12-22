import { useEffect, useMemo, useRef, useState } from 'react';
import { BIO_PARAGRAPHS } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { playKeyTick } from '../utils/soundEffects';

interface BioTerminalProps {
  open: boolean;
  soundEnabled: boolean;
  onTypingChange?: (typing: boolean) => void;
  onClose: () => void;
}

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
  const pauseAfter = lines[0].text.length + lines[1].text.length;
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

    let current = 0;

    const tick = () => {
      if (cancelledRef.current) return;
      current += 1;
      setTypedChars(current);
      if (current < totalChars) {
        playKeyTick(soundEnabled);
        timeoutRef.current = window.setTimeout(tick, current === pauseAfter ? 240 : 30);
      } else {
        timeoutRef.current = null;
        onTypingChange?.(false);
      }
    };

    timeoutRef.current = window.setTimeout(tick, 30);

    return () => {
      cancelledRef.current = true;
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      onTypingChange?.(false);
    };
  }, [open, totalChars, pauseAfter, reducedMotion, soundEnabled]);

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
          <span className="text-[#22C55E]/90">FILE // BIO</span>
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

        <div className="sheet-scroll space-y-3.5 p-4 font-mono text-[12.5px] leading-relaxed">
          {rendered.map((line) => {
            if (!line.shown) return null;
            if (line.kind === 'meta') {
              return (
                <p key={line.index} className="text-[11px] text-[#22C55E]/80">
                  {line.shown}
                  {line.active && <span className="crt-cursor" aria-hidden="true" />}
                </p>
              );
            }
            return (
              <p key={line.index} className="text-[#86EFAC]">
                {line.shown}
                {line.active && <span className="crt-cursor" aria-hidden="true" />}
              </p>
            );
          })}

          {!typingDone && (
            <p className="text-[10px] text-[#22C55E]/55">
              Tap terminal to finish typing…
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
