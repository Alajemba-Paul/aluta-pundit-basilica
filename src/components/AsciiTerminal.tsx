import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { type Exhibit } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { playKeyTick } from '../utils/soundEffects';

const WireframeObject = lazy(() => import('./WireframeObject'));

interface AsciiTerminalProps {
  exhibit: Exhibit;
  soundEnabled: boolean;
  storyboardActive: boolean;
  onClose: () => void;
  onOpenLightbox: (src: string, caption?: string) => void;
}

interface TypedLine {
  kind: 'meta' | 'header' | 'body' | 'bullet';
  text: string;
}

function buildTerminalLines(exhibit: Exhibit): TypedLine[] {
  const lines: TypedLine[] = [
    { kind: 'meta', text: `> DECRYPTING EXHIBIT // ${exhibit.logCode}.LOG` },
    { kind: 'meta', text: '> STATUS: VERIFIED' },
    { kind: 'header', text: exhibit.title },
    { kind: 'meta', text: `ROLE: ${exhibit.role}` },
  ];
  if (exhibit.period) {
    lines.push({ kind: 'meta', text: `PERIOD: ${exhibit.period}` });
  }
  for (const detail of exhibit.details) {
    lines.push({ kind: 'bullet', text: detail });
  }
  return lines;
}

function TerminalImage({
  src,
  alt,
  caption,
  onClick,
}: {
  src: string;
  alt: string;
  caption?: string;
  onClick: () => void;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="block w-full overflow-hidden rounded-[2px] border border-[rgba(74,222,128,0.28)] bg-[#0A100A] text-left"
    >
      <img
        src={src}
        alt={alt}
        loading="eager"
        onError={() => setFailed(true)}
        className="h-36 w-full object-cover object-top"
      />
      {caption && (
        <span className="block border-t border-[rgba(74,222,128,0.2)] px-2.5 py-1 font-mono text-[10px] text-[#22C55E]/80">
          {caption}
        </span>
      )}
    </button>
  );
}

export function AsciiTerminal({
  exhibit,
  soundEnabled,
  storyboardActive,
  onClose,
  onOpenLightbox,
}: AsciiTerminalProps) {
  const reducedMotion = usePrefersReducedMotion();
  const lines = useMemo(() => buildTerminalLines(exhibit), [exhibit]);
  const totalChars = useMemo(
    () => lines.reduce((sum, l) => sum + l.text.length, 0),
    [lines],
  );

  const [typedChars, setTypedChars] = useState(() => (reducedMotion ? totalChars : 0));

  useEffect(() => {
    if (reducedMotion) {
      setTypedChars(totalChars);
      return;
    }
    setTypedChars(0);
    let current = 0;
    const step = totalChars > 260 ? 5 : totalChars > 140 ? 3 : 2;
    const timer = window.setInterval(() => {
      current = Math.min(totalChars, current + step);
      setTypedChars(current);
      if (current < totalChars) {
        playKeyTick(soundEnabled);
      } else {
        window.clearInterval(timer);
      }
    }, 18);
    return () => window.clearInterval(timer);
  }, [exhibit.id, totalChars, reducedMotion, soundEnabled]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const typingDone = typedChars >= totalChars;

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
      className={[
        'pointer-events-none fixed inset-0 z-50 flex flex-col justify-end p-2.5 sm:p-5 md:items-end md:justify-center',
        storyboardActive ? 'pb-16 sm:pb-20 md:pb-5' : 'safe-bottom',
      ].join(' ')}
      role="dialog"
      aria-modal="false"
      aria-label={`${exhibit.title} terminal dossier`}
    >
      <aside
        onClick={(e) => {
          e.stopPropagation();
          if (!typingDone) setTypedChars(totalChars);
        }}
        className="crt-terminal pointer-events-auto flex max-h-[64dvh] w-full max-w-[440px] flex-col overflow-hidden md:max-h-[82dvh] md:w-[420px]"
      >
        {/* Terminal top bar */}
        <div className="flex items-center justify-between border-b border-[rgba(74,222,128,0.26)] bg-[#070C07] px-3 py-2 font-mono text-[10.5px]">
          <span className="truncate text-[#22C55E]/90">
            {exhibit.stamp}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="ctrl-press shrink-0 rounded-[2px] border border-[rgba(74,222,128,0.3)] px-2 py-0.5 font-mono text-[10px] text-[#4ADE80] hover:bg-[rgba(74,222,128,0.12)]"
          >
            [ CLOSE // ESC ]
          </button>
        </div>

        <div className="sheet-scroll flex-1 space-y-3 p-3.5 font-mono">
          {/* Flagship WireframeObject tinted in phosphor green */}
          {exhibit.wireframeSrc ? (
            <div className="relative h-40 w-full overflow-hidden rounded-[2px] border border-[rgba(74,222,128,0.28)] bg-[#030503]">
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center text-[11px] text-[#22C55E]/70">
                    &gt; LOADING WIREFRAME...
                  </div>
                }
              >
                <WireframeObject
                  key={exhibit.id}
                  src={exhibit.wireframeSrc}
                  nodeColor="#4ADE80"
                  lineColor="#86EFAC"
                  glow={0.45}
                  topology={0.08}
                  hiddenLines={0.18}
                  lineWidth={1}
                  scan={0.8}
                  scanSpeed={1.1}
                  autoRotate={true}
                  autoRotateSpeed={1.4}
                  className="h-full w-full"
                />
              </Suspense>
            </div>
          ) : exhibit.image ? (
            <TerminalImage
              key={exhibit.image}
              src={exhibit.image}
              alt={exhibit.imageCaption ?? exhibit.title}
              caption={exhibit.imageCaption}
              onClick={() => onOpenLightbox(exhibit.image!, exhibit.imageCaption)}
            />
          ) : null}

          {/* Typewriter output */}
          <div className="space-y-2 text-[12px] leading-relaxed">
            {rendered.map((line) => {
              if (!line.shown) return null;
              if (line.kind === 'meta') {
                return (
                  <p key={line.index} className="text-[11px] text-[#22C55E]/80 break-words">
                    {line.shown}
                    {line.active && <span className="crt-cursor" aria-hidden="true" />}
                  </p>
                );
              }
              if (line.kind === 'header') {
                return (
                  <h2
                    key={line.index}
                    className="pt-1 text-[15px] font-semibold leading-snug text-[#4ADE80]"
                  >
                    {line.shown}
                    {line.active && <span className="crt-cursor" aria-hidden="true" />}
                  </h2>
                );
              }
              return (
                <p
                  key={line.index}
                  className="pl-3 -indent-3 text-[12px] leading-relaxed text-[#86EFAC]"
                >
                  <span className="text-[#22C55E]/70">- </span>
                  {line.shown}
                  {line.active && <span className="crt-cursor" aria-hidden="true" />}
                </p>
              );
            })}
          </div>

          {/* Primary Link(s) */}
          {exhibit.links && exhibit.links.length > 0 && typingDone && (
            <div className="flex flex-wrap gap-2 border-t border-[rgba(74,222,128,0.2)] pt-3">
              {exhibit.links.map((link, idx) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className={[
                    'ctrl-press inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1.5 font-mono text-[11px] font-medium',
                    idx === 0
                      ? 'bg-[#4ADE80] text-[#050805]'
                      : 'border border-[rgba(74,222,128,0.4)] text-[#4ADE80]',
                  ].join(' ')}
                >
                  <span>
                    [ {idx === 0 ? `OPEN SOURCE LINK` : link.label.toUpperCase()} ]
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              ))}
            </div>
          )}

          {/* Extra photos */}
          {exhibit.gallery && exhibit.gallery.length > 0 && typingDone && (
            <div className="grid grid-cols-2 gap-2 border-t border-[rgba(74,222,128,0.2)] pt-3">
              {exhibit.gallery.map((photo) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => onOpenLightbox(photo.src, photo.caption)}
                  className="overflow-hidden rounded-[2px] border border-[rgba(74,222,128,0.25)] bg-[#0A100A]"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="eager"
                    className="h-20 w-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
