import {
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  BOARD_SIZE,
  BOARD_THREADS,
  EXHIBITS,
  GUESTBOOK_PIN,
  HOME_PIN,
  IDENTITY,
  NAV_ITEMS,
  type BoardClusterId,
  type Exhibit,
  type PinPosition,
} from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { GuestbookSheet } from './GuestbookSheet';

interface PinboardCanvasProps {
  focusCluster: BoardClusterId;
  focusNonce: number;
  selectedExhibitId: string | null;
  onSelectExhibit: (exhibit: Exhibit) => void;
  onSeeWork: () => void;
  onToast: (message: string) => void;
}

interface ViewState {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.36;
const MAX_SCALE = 1.65;
const DRAG_THRESHOLD = 6;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function getPinAnchor(id: string): { x: number; y: number } {
  if (id === 'home') {
    return { x: HOME_PIN.x + HOME_PIN.w / 2, y: HOME_PIN.y };
  }
  if (id === 'guestbook') {
    return { x: GUESTBOOK_PIN.x + GUESTBOOK_PIN.w / 2, y: GUESTBOOK_PIN.y };
  }
  const ex = EXHIBITS.find((e) => e.id === id);
  if (!ex) return { x: 800, y: 550 };
  return { x: ex.pin.x + ex.pin.w / 2, y: ex.pin.y };
}

function buildBezierPath(
  from: { x: number; y: number },
  to: { x: number; y: number },
): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const sag = Math.min(72, Math.max(24, Math.hypot(dx, dy) * 0.14));
  const c1x = from.x + dx * 0.33;
  const c1y = from.y + dy * 0.15 + sag;
  const c2x = from.x + dx * 0.67;
  const c2y = to.y - dy * 0.15 + sag;
  return `M ${from.x} ${from.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${to.x} ${to.y}`;
}

function computeFitView(
  rect: { x: number; y: number; w: number; h: number },
  vpW: number,
  vpH: number,
  paddingTop = 58,
  paddingBottom = 86,
  paddingX = 18,
): ViewState {
  const availW = Math.max(240, vpW - paddingX * 2);
  const availH = Math.max(260, vpH - paddingTop - paddingBottom);
  const scale = Math.max(
    MIN_SCALE,
    Math.min(MAX_SCALE, Math.min(availW / rect.w, availH / rect.h)),
  );
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  return {
    scale,
    x: vpW / 2 - cx * scale,
    y: paddingTop + availH / 2 - cy * scale,
  };
}

function computeHomeView(vpW: number, vpH: number): ViewState {
  if (vpW < 768) {
    // Center directly on the Home anchor card on 390×844 mobile with clean margins.
    return computeFitView(
      { x: HOME_PIN.x - 10, y: HOME_PIN.y - 12, w: HOME_PIN.w + 20, h: 256 },
      vpW,
      vpH,
      58,
      92,
      12,
    );
  }
  // On desktop, frame the full spatial board comfortably so threads & clusters read immediately.
  return computeFitView(
    { x: 110, y: 40, w: 1380, h: 1030 },
    vpW,
    vpH,
    56,
    84,
    24,
  );
}

function clampView(view: ViewState, vpW: number, vpH: number, elastic = false): ViewState {
  const scale = elastic
    ? Math.max(MIN_SCALE * 0.88, Math.min(MAX_SCALE * 1.08, view.scale))
    : Math.max(MIN_SCALE, Math.min(MAX_SCALE, view.scale));
  const boardW = BOARD_SIZE.width * scale;
  const boardH = BOARD_SIZE.height * scale;
  const slack = elastic ? 90 : 0;

  let minX = vpW - boardW - 120;
  let maxX = 120;
  if (boardW < vpW) {
    const center = (vpW - boardW) / 2;
    minX = center - 160;
    maxX = center + 160;
  }

  let minY = vpH - boardH - 120;
  let maxY = 110;
  if (boardH < vpH) {
    const center = (vpH - boardH) / 2;
    minY = center - 140;
    maxY = center + 140;
  }

  return {
    scale,
    x: Math.max(minX - slack, Math.min(maxX + slack, view.x)),
    y: Math.max(minY - slack, Math.min(maxY + slack, view.y)),
  };
}

function PortraitAvatar({
  active,
  onToggle,
}: {
  active: boolean;
  onToggle: () => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label="Toggle portrait color"
      className="group relative h-[86px] w-[72px] shrink-0 overflow-hidden rounded-[6px] border border-[rgba(255,255,255,0.1)] bg-[#181B22]"
    >
      {!failed ? (
        <img
          src={IDENTITY.portrait}
          alt={IDENTITY.displayName}
          loading="eager"
          onError={() => setFailed(true)}
          className={[
            'h-full w-full object-cover object-top transition-[filter,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
            active
              ? 'scale-[1.02] grayscale-0 contrast-100'
              : 'grayscale contrast-[1.06] group-hover:scale-[1.02] group-hover:grayscale-0 group-hover:contrast-100',
          ].join(' ')}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center font-display text-lg tracking-wider text-[#F4F1EC]">
          {IDENTITY.monogram}
        </span>
      )}
    </button>
  );
}

export function PinboardCanvas({
  focusCluster,
  focusNonce,
  selectedExhibitId,
  onSelectExhibit,
  onSeeWork,
  onToast,
}: PinboardCanvasProps) {
  const reducedMotion = usePrefersReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const viewRef = useRef<ViewState>({ x: 0, y: 0, scale: 0.9 });
  const targetRef = useRef<ViewState | null>(null);
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const rafRef = useRef<number | null>(null);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragMovedRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastMoveRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const pinchRef = useRef<{ dist: number; scale: number; midX: number; midY: number } | null>(null);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [epigraphIndex, setEpigraphIndex] = useState(0);
  const [portraitColor, setPortraitColor] = useState(false);

  const applyTransform = useCallback((v: ViewState) => {
    if (!boardRef.current) return;
    boardRef.current.style.transform = `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.scale})`;
  }, []);

  const stopAnim = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startAnim = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const vp = viewportRef.current;
      if (!vp) {
        rafRef.current = null;
        return;
      }
      const vpW = vp.clientWidth;
      const vpH = vp.clientHeight;
      const cur = viewRef.current;

      if (targetRef.current) {
        const tgt = targetRef.current;
        if (reducedMotion) {
          viewRef.current = tgt;
          targetRef.current = null;
          applyTransform(tgt);
          rafRef.current = null;
          return;
        }
        const k = 0.16;
        const nx = cur.x + (tgt.x - cur.x) * k;
        const ny = cur.y + (tgt.y - cur.y) * k;
        const ns = cur.scale + (tgt.scale - cur.scale) * k;
        viewRef.current = { x: nx, y: ny, scale: ns };
        applyTransform(viewRef.current);

        if (
          Math.abs(tgt.x - nx) < 0.4 &&
          Math.abs(tgt.y - ny) < 0.4 &&
          Math.abs(tgt.scale - ns) < 0.001
        ) {
          viewRef.current = tgt;
          targetRef.current = null;
          applyTransform(tgt);
          rafRef.current = null;
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      // Inertia + rubber-band settle
      const vel = velocityRef.current;
      const nextRaw: ViewState = {
        x: cur.x + vel.vx,
        y: cur.y + vel.vy,
        scale: cur.scale,
      };
      vel.vx *= 0.91;
      vel.vy *= 0.91;

      const clamped = clampView(nextRaw, vpW, vpH, false);
      const settleX = nextRaw.x + (clamped.x - nextRaw.x) * 0.2;
      const settleY = nextRaw.y + (clamped.y - nextRaw.y) * 0.2;
      const settleS = nextRaw.scale + (clamped.scale - nextRaw.scale) * 0.2;

      viewRef.current = { x: settleX, y: settleY, scale: settleS };
      applyTransform(viewRef.current);

      const moving =
        Math.abs(vel.vx) > 0.2 ||
        Math.abs(vel.vy) > 0.2 ||
        Math.abs(clamped.x - settleX) > 0.4 ||
        Math.abs(clamped.y - settleY) > 0.4 ||
        Math.abs(clamped.scale - settleS) > 0.001;

      if (moving && !reducedMotion) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        viewRef.current = clamped;
        vel.vx = 0;
        vel.vy = 0;
        applyTransform(clamped);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyTransform, reducedMotion]);

  // Initial fit on load & resize
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const init = computeHomeView(vp.clientWidth, vp.clientHeight);
    viewRef.current = init;
    applyTransform(init);

    const onResize = () => {
      if (!viewportRef.current) return;
      const clamped = clampView(
        viewRef.current,
        viewportRef.current.clientWidth,
        viewportRef.current.clientHeight,
        false,
      );
      viewRef.current = clamped;
      applyTransform(clamped);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      stopAnim();
    };
  }, [applyTransform, stopAnim]);

  // Focus cluster smoothly when dock changes
  useEffect(() => {
    if (focusNonce === 0) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const vpW = vp.clientWidth;
    const vpH = vp.clientHeight;
    let next: ViewState;
    if (focusCluster === 'home') {
      next = computeHomeView(vpW, vpH);
    } else {
      const nav = NAV_ITEMS.find((item) => item.id === focusCluster);
      next = nav?.focusRect
        ? computeFitView(nav.focusRect, vpW, vpH, 58, 92, 16)
        : computeHomeView(vpW, vpH);
    }
    velocityRef.current = { vx: 0, vy: 0 };
    targetRef.current = clampView(next, vpW, vpH, false);
    if (reducedMotion) {
      viewRef.current = targetRef.current;
      targetRef.current = null;
      applyTransform(viewRef.current);
      return;
    }
    startAnim();
  }, [focusCluster, focusNonce, reducedMotion, applyTransform, startAnim]);

  // Rotate secondary epigraph calmly (respects reduced motion)
  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setEpigraphIndex((i) => (i + 1) % IDENTITY.epigraphs.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  // Compute adjacency graph for thread & sibling highlighting
  const highlightId = activeId ?? selectedExhibitId;
  const { highlightedThreads, linkedNodes } = useMemo(() => {
    const tSet = new Set<string>();
    const nSet = new Set<string>();
    if (!highlightId) return { highlightedThreads: tSet, linkedNodes: nSet };
    nSet.add(highlightId);
    for (const thread of BOARD_THREADS) {
      if (thread.from === highlightId || thread.to === highlightId) {
        tSet.add(thread.id);
        nSet.add(thread.from);
        nSet.add(thread.to);
      }
    }
    return { highlightedThreads: tSet, linkedNodes: nSet };
  }, [highlightId]);

  const threadPaths = useMemo(
    () =>
      BOARD_THREADS.map((t) => ({
        ...t,
        d: buildBezierPath(getPinAnchor(t.from), getPinAnchor(t.to)),
      })),
    [],
  );

  // Pointer & pinch-to-zoom handlers
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    targetRef.current = null;
    velocityRef.current = { vx: 0, vy: 0 };
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      isDraggingRef.current = true;
      dragMovedRef.current = 0;
      lastMoveRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
      pinchRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = {
        dist: Math.max(dist, 1),
        scale: viewRef.current.scale,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    const prevPt = pointersRef.current.get(e.pointerId)!;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const vp = viewportRef.current;
    if (!vp) return;
    const vpW = vp.clientWidth;
    const vpH = vp.clientHeight;

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;

      const cur = viewRef.current;
      const desiredScale = pinchRef.current.scale * (dist / pinchRef.current.dist);
      const nextScale = Math.max(MIN_SCALE * 0.88, Math.min(MAX_SCALE * 1.08, desiredScale));
      const worldX = (pinchRef.current.midX - cur.x) / cur.scale;
      const worldY = (pinchRef.current.midY - cur.y) / cur.scale;
      const next = clampView(
        {
          scale: nextScale,
          x: midX - worldX * nextScale,
          y: midY - worldY * nextScale,
        },
        vpW,
        vpH,
        true,
      );
      pinchRef.current.midX = midX;
      pinchRef.current.midY = midY;
      viewRef.current = next;
      applyTransform(next);
      dragMovedRef.current = 99;
      return;
    }

    if (!isDraggingRef.current) return;
    const dx = e.clientX - prevPt.x;
    const dy = e.clientY - prevPt.y;
    dragMovedRef.current += Math.hypot(dx, dy);

    if (
      dragMovedRef.current > DRAG_THRESHOLD &&
      !(e.currentTarget as HTMLDivElement).hasPointerCapture(e.pointerId)
    ) {
      try {
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    const next = clampView(
      {
        x: viewRef.current.x + dx,
        y: viewRef.current.y + dy,
        scale: viewRef.current.scale,
      },
      vpW,
      vpH,
      true,
    );
    viewRef.current = next;
    applyTransform(next);

    const now = performance.now();
    if (lastMoveRef.current) {
      const dt = Math.max(8, now - lastMoveRef.current.t);
      const scaleDt = 16.67 / dt;
      velocityRef.current = {
        vx: (e.clientX - lastMoveRef.current.x) * scaleDt * 0.65,
        vy: (e.clientY - lastMoveRef.current.y) * scaleDt * 0.65,
      };
    }
    lastMoveRef.current = { x: e.clientX, y: e.clientY, t: now };
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      isDraggingRef.current = false;
      startAnim();
    }
  };

  // Wheel zoom (desktop trackpad/mouse)
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetRef.current = null;
      velocityRef.current = { vx: 0, vy: 0 };
      const cur = viewRef.current;
      const factor = e.deltaY > 0 ? 0.92 : 1.08;
      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, cur.scale * factor));
      const rect = vp.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const worldX = (px - cur.x) / cur.scale;
      const worldY = (py - cur.y) / cur.scale;
      const clamped = clampView(
        {
          scale: nextScale,
          x: px - worldX * nextScale,
          y: py - worldY * nextScale,
        },
        vp.clientWidth,
        vp.clientHeight,
        false,
      );
      viewRef.current = clamped;
      applyTransform(clamped);
    };
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, [applyTransform]);

  const handleCardClick = (exhibit: Exhibit) => {
    if (dragMovedRef.current > DRAG_THRESHOLD) return;
    onSelectExhibit(exhibit);
  };

  const isDimmed = (id: string) => highlightId !== null && !linkedNodes.has(id);
  const isNodeLinked = (id: string) => highlightId !== null && linkedNodes.has(id);

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={() => {
        if (dragMovedRef.current <= DRAG_THRESHOLD) {
          setActiveId(null);
        }
      }}
      className="pinboard-dot-grid relative h-full w-full cursor-grab overflow-hidden touch-none active:cursor-grabbing"
    >
      <div
        ref={boardRef}
        className="absolute left-0 top-0"
        style={{
          width: `${BOARD_SIZE.width}px`,
          height: `${BOARD_SIZE.height}px`,
          transformOrigin: '0 0',
          willChange: 'transform',
        }}
      >
        {/* Outer SVG coordinate ticks */}
        <svg
          width={BOARD_SIZE.width}
          height={BOARD_SIZE.height}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <rect
            x="24"
            y="24"
            width={BOARD_SIZE.width - 48}
            height={BOARD_SIZE.height - 48}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="1"
          />
          {[0, 200, 400, 600, 800, 1000, 1200, 1400, 1600].map((tick) => {
            const x = Math.min(BOARD_SIZE.width - 24, Math.max(24, tick));
            return (
              <g key={`tx-${tick}`}>
                <line x1={x} y1={24} x2={x} y2={34} stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                <text
                  x={x}
                  y={16}
                  textAnchor="middle"
                  fill="rgba(156,154,149,0.55)"
                  fontSize="9"
                >
                  {tick}
                </text>
              </g>
            );
          })}
          {[0, 200, 400, 600, 800, 1000, 1100].map((tick) => {
            const y = Math.min(BOARD_SIZE.height - 24, Math.max(24, tick));
            return (
              <g key={`ty-${tick}`}>
                <line x1={24} y1={y} x2={34} y2={y} stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                <text
                  x={18}
                  y={y + 3}
                  textAnchor="end"
                  fill="rgba(156,154,149,0.55)"
                  fontSize="9"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Subtle cluster headings */}
          <text x="160" y="62" fill="rgba(156,154,149,0.5)" fontSize="11" letterSpacing="2" style={{ fontFamily: 'Cinzel, serif' }}>
            PROJECTS
          </text>
          <text x="610" y="192" fill="rgba(156,154,149,0.5)" fontSize="11" letterSpacing="2" style={{ fontFamily: 'Cinzel, serif' }}>
            ACHIEVEMENTS
          </text>
          <text x="1110" y="342" fill="rgba(156,154,149,0.5)" fontSize="11" letterSpacing="2" style={{ fontFamily: 'Cinzel, serif' }}>
            LEADERSHIP
          </text>
          <text x="150" y="842" fill="rgba(156,154,149,0.5)" fontSize="11" letterSpacing="2" style={{ fontFamily: 'Cinzel, serif' }}>
            MEDIA &amp; WRITING
          </text>
        </svg>

        {/* Exact SVG Cubic Bezier connector threads anchored to top-center pin coordinates */}
        <svg
          width={BOARD_SIZE.width}
          height={BOARD_SIZE.height}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          {threadPaths.map((thread) => {
            const isHighlighted = highlightedThreads.has(thread.id);
            const hasSelection = highlightId !== null;
            return (
              <motion.path
                key={thread.id}
                d={thread.d}
                pathLength={1}
                strokeDasharray={1}
                fill="none"
                stroke={isHighlighted ? '#E0533C' : '#D4AF37'}
                strokeWidth={isHighlighted ? 1.6 : 1}
                initial={reducedMotion ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                animate={{
                  strokeDashoffset: 0,
                  strokeOpacity: isHighlighted ? 1 : hasSelection ? 0.14 : 0.35,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        strokeDashoffset: { duration: 1.2, ease: EASE_OUT },
                        strokeOpacity: { duration: 0.18, ease: EASE_OUT },
                      }
                }
              />
            );
          })}
        </svg>

        {/* ── HOME CENTER ANCHOR (x: 610, y: 400, w: 380) ── */}
        <article
          onMouseEnter={() => setActiveId('home')}
          onMouseLeave={() => setActiveId((prev) => (prev === 'home' ? null : prev))}
          onClick={(e) => {
            e.stopPropagation();
            if (dragMovedRef.current <= DRAG_THRESHOLD) {
              setActiveId((prev) => (prev === 'home' ? null : 'home'));
            }
          }}
          style={{
            left: `${HOME_PIN.x}px`,
            top: `${HOME_PIN.y}px`,
            width: `${HOME_PIN.w}px`,
            opacity: isDimmed('home') ? 0.45 : 1,
            transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={[
            'pin-card absolute max-h-[224px] px-4 py-3',
            isNodeLinked('home') ? 'pin-card-linked' : 'pin-card-active',
          ].join(' ')}
        >
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0A0B0E]"
            style={{ backgroundColor: isNodeLinked('home') ? '#E0533C' : '#D4AF37' }}
          />

          <div className="flex items-start gap-3">
            <PortraitAvatar
              active={portraitColor}
              onToggle={() => setPortraitColor((p) => !p)}
            />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[14px] font-semibold leading-[1.2] tracking-[0.04em] text-[#F4F1EC]">
                {IDENTITY.fullName}
              </h1>
              <p className="mt-0.5 text-[11px] font-medium text-[#9C9A95]">
                {IDENTITY.brand} · {IDENTITY.location}
              </p>
              <p className="mt-1.5 text-[11.5px] leading-[1.35] text-[#F4F1EC]">
                {IDENTITY.statusLine}
              </p>
            </div>
          </div>

          <p className="mt-2 truncate text-[10.5px] text-[#9C9A95]">
            {IDENTITY.proofChips.join(' · ')}
          </p>

          <div className="mt-2 flex flex-col gap-1.5">
            <div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSeeWork();
                }}
                className="ctrl-press cta-gold-hover inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-[#D4AF37] px-3 py-1.5 text-[11.5px] font-semibold text-[#0A0B0E]"
              >
                <span>See the work</span>
              </button>
            </div>
            <p className="font-quote text-[12px] italic leading-[1.25] text-[#9C9A95]">
              “{IDENTITY.epigraphs[epigraphIndex]}”
            </p>
          </div>
        </article>

        {/* ── EXHIBIT CARDS ── */}
        {EXHIBITS.map((exhibit) => {
          const pin: PinPosition = exhibit.pin;
          const linked = isNodeLinked(exhibit.id);
          const selected = selectedExhibitId === exhibit.id;
          const compact =
            exhibit.id === 'moxie-markets' ||
            exhibit.id === 'percorium' ||
            exhibit.id === 'graben-labs' ||
            exhibit.id === 'sabitax' ||
            exhibit.id === 'informatics-olympiad' ||
            exhibit.id === 'spelling-bee';

          return (
            <button
              key={exhibit.id}
              type="button"
              onMouseEnter={() => setActiveId(exhibit.id)}
              onMouseLeave={() =>
                setActiveId((prev) => (prev === exhibit.id ? null : prev))
              }
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick(exhibit);
              }}
              style={{
                left: `${pin.x}px`,
                top: `${pin.y}px`,
                width: `${pin.w}px`,
                opacity: isDimmed(exhibit.id) ? 0.45 : 1,
                transition:
                  'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 160ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={[
                'pin-card pin-card-hover ctrl-press link-arrow-group absolute flex flex-col text-left',
                compact ? 'px-3 py-2.5' : 'px-3.5 py-3',
                selected
                  ? 'pin-card-active'
                  : linked
                    ? 'pin-card-linked'
                    : '',
              ].join(' ')}
            >
              {/* Exact top-center pin dot */}
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0A0B0E]"
                style={{
                  backgroundColor: linked || selected ? '#E0533C' : '#D4AF37',
                }}
              />

              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-[12px] font-semibold leading-[1.25] tracking-[0.03em] text-[#F4F1EC]">
                  {exhibit.title}
                </h2>
                <ArrowUpRight
                  className="link-arrow mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9C9A95]"
                  strokeWidth={1.6}
                />
              </div>

              <p className="mt-1 truncate text-[10.5px] font-medium text-[#9C9A95]">
                {exhibit.role}
              </p>

              <p
                className={[
                  'mt-1.5 text-[11px] leading-[1.35] text-[#D7D2CA]',
                  compact ? 'line-clamp-2' : 'line-clamp-2',
                ].join(' ')}
              >
                {exhibit.summary}
              </p>
            </button>
          );
        })}

        {/* ── GUESTBOOK PINNED ARCHIVAL PAPER SHEET (x: 780, y: 640, w: 290) ── */}
        <div
          className="absolute"
          style={{
            left: `${GUESTBOOK_PIN.x}px`,
            top: `${GUESTBOOK_PIN.y}px`,
            width: `${GUESTBOOK_PIN.w}px`,
          }}
        >
          <GuestbookSheet
            variant="pin"
            highlighted={isNodeLinked('guestbook')}
            dimmed={isDimmed('guestbook')}
            onEnter={() => setActiveId('guestbook')}
            onLeave={() => setActiveId((prev) => (prev === 'guestbook' ? null : prev))}
            onToast={onToast}
          />
        </div>
      </div>
    </div>
  );
}
