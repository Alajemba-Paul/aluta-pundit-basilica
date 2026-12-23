import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ArrowUpRight } from 'lucide-react';
import { type Exhibit } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { playKeyTick } from '../utils/soundEffects';

const WireframeObject = lazy(() => import('./WireframeObject'));

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

class WireframeErrorBoundary extends Component<
  ErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully fall back to phosphor-green CRT logo
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface AsciiTerminalProps {
  exhibit: Exhibit;
  soundEnabled: boolean;
  storyboardActive: boolean;
  onTypingChange?: (typing: boolean) => void;
  onClose: () => void;
  onOpenLightbox: (src: string, caption?: string) => void;
}

interface TypedLine {
  kind: 'meta' | 'header' | 'bullet';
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

/**
 * Phosphor-green CRT fallback logo whenever WireframeObject fails to load or trace.
 */
function CrtFallbackLogo({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex h-40 w-full items-center justify-center rounded-[2px] border border-[rgba(74,222,128,0.28)] bg-[#030503] p-5">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="eager"
          onError={() => setFailed(true)}
          className="max-h-28 max-w-[78%] object-contain"
          style={{
            filter: 'brightness(0) invert(1) sepia(1) hue-rotate(85deg) saturate(3)',
          }}
        />
      ) : (
        <span className="border border-[rgba(74,222,128,0.35)] px-3 py-1.5 font-mono text-xs tracking-[0.12em] text-[#4ADE80]">
          [ {alt.toUpperCase()} ]
        </span>
      )}
    </div>
  );
}

function FlagshipVisual({
  wireframeSrc,
  fallbackSrc,
  alt,
}: {
  wireframeSrc: string;
  fallbackSrc?: string;
  alt: string;
}) {
  const [useFallback, setUseFallback] = useState(false);
  const loadedRef = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const fallbackNode = <CrtFallbackLogo src={fallbackSrc ?? wireframeSrc} alt={alt} />;

  useEffect(() => {
    setUseFallback(false);
    loadedRef.current = false;

    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setUseFallback(true);
        return;
      }
    } catch {
      setUseFallback(true);
      return;
    }

    const timer = window.setTimeout(() => {
      const canvas = boxRef.current?.querySelector('canvas');
      if (!canvas) {
        setUseFallback(true);
        return;
      }
      if (!loadedRef.current) {
        setUseFallback(true);
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [wireframeSrc]);

  if (useFallback) return fallbackNode;

  return (
    <div
      ref={boxRef}
      className="relative h-40 w-full overflow-hidden rounded-[2px] border border-[rgba(74,222,128,0.28)] bg-[#030503]"
    >
      <WireframeErrorBoundary key={wireframeSrc} fallback={fallbackNode}>
        <Suspense fallback={fallbackNode}>
          <WireframeObject
            key={wireframeSrc}
            src={wireframeSrc}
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
            onLoad={() => {
              loadedRef.current = true;
            }}
            onError={() => setUseFallback(true)}
            className="h-full w-full"
          />
        </Suspense>
      </WireframeErrorBoundary>
    </div>
  );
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
      <div className="flex w-full items-center justify-center bg-[#030503]">
        <img
          src={src}
          alt={alt}
          loading="eager"
          onError={() => setFailed(true)}
          className="max-h-56 w-full object-contain"
        />
      </div>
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
  onTypingChange,
  onClose,
  onOpenLightbox,
}: AsciiTerminalProps) {
  const reducedMotion = usePrefersReducedMotion();
  const lines = useMemo(() => buildTerminalLines(exhibit), [exhibit]);
  const totalChars = useMemo(
    () => lines.reduce((sum, l) => sum + l.text.length, 0),
    [lines],
  );
  const pauseAfterChars = useMemo(
    () => (lines[0]?.text.length ?? 0) + (lines[1]?.text.length ?? 0),
    [lines],
  );

  const [typedChars, setTypedChars] = useState(() => (reducedMotion ? totalChars : 0));
  const cancelledRef = useRef(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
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
        const delay = current === pauseAfterChars ? 240 : 30;
        timeoutRef.current = window.setTimeout(tick, delay);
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
  }, [exhibit.id, totalChars, pauseAfterChars, reducedMotion, soundEnabled]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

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
      className={[
        'pointer-events-none fixed inset-0 z-50 flex flex-col justify-end p-2.5 sm:p-5 md:items-end md:justify-center',
        storyboardActive
          ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:pb-20 md:pb-5'
          : 'safe-bottom',
      ].join(' ')}
      role="dialog"
      aria-modal="false"
      aria-label={`${exhibit.title} terminal dossier`}
    >
      <aside
        onClick={(e) => {
          e.stopPropagation();
          skipTyping();
        }}
        className={[
          'crt-terminal pointer-events-auto flex w-full max-w-[440px] flex-col overflow-hidden md:max-h-[82dvh] md:w-[420px]',
          storyboardActive ? 'max-h-[58dvh]' : 'max-h-[64dvh]',
        ].join(' ')}
      >
        <div className="flex items-center justify-between border-b border-[rgba(74,222,128,0.26)] bg-[#070C07] px-3 py-2 font-mono text-[10.5px]">
          <span className="truncate text-[#22C55E]/90">{exhibit.stamp}</span>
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
          {exhibit.wireframeSrc ? (
            <FlagshipVisual
              wireframeSrc={exhibit.wireframeSrc}
              fallbackSrc={exhibit.image}
              alt={exhibit.title}
            />
          ) : exhibit.image ? (
            <TerminalImage
              key={exhibit.image}
              src={exhibit.image}
              alt={exhibit.imageCaption ?? exhibit.title}
              caption={exhibit.imageCaption}
              onClick={() => onOpenLightbox(exhibit.image!, exhibit.imageCaption)}
            />
          ) : null}

          <div className="space-y-2 text-[12px] leading-relaxed">
            {rendered.map((line) => {
              if (!line.shown) return null;
              if (line.kind === 'meta') {
                return (
                  <p key={line.index} className="break-words text-[11px] text-[#22C55E]/80">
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
                  className="-indent-3 pl-3 text-[12px] leading-relaxed text-[#86EFAC]"
                >
                  <span className="text-[#22C55E]/70">- </span>
                  {line.shown}
                  {line.active && <span className="crt-cursor" aria-hidden="true" />}
                </p>
              );
            })}
          </div>

          {!typingDone && (
            <p className="text-[10px] text-[#22C55E]/55">
              Tap terminal to finish typing…
            </p>
          )}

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
                    [ {idx === 0 ? 'OPEN SOURCE LINK' : link.label.toUpperCase()} ]
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              ))}
            </div>
          )}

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
