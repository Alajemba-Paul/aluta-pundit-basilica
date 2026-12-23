import {
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion } from 'framer-motion';
import {
  BOARD_SIZE,
  BOARD_THREADS,
  EXHIBITS,
  GUESTBOOK_PIN,
  HOME_PIN,
  IDENTITY,
  type Exhibit,
  type PinSpec,
} from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { GuestbookSheet } from './GuestbookSheet';
import { PullChain } from './PullChain';

interface CaseBoardCanvasProps {
  lit: boolean;
  selectedExhibitId: string | null;
  focusRequest: {
    target: 'home' | 'guestbook' | string;
    nonce: number;
  };
  onSelectExhibit: (exhibit: Exhibit) => void;
  onToggleLight: () => void;
  onOpenPuzzle: () => void;
  onOpenContact: () => void;
  onOpenBio: () => void;
  onDismissSpotlight: () => void;
  onToast: (message: string) => void;
}

interface ViewState {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.34;
const MAX_SCALE = 1.65;
const DRAG_THRESHOLD = 6;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function getPinAnchor(id: string): { x: number; y: number } {
  if (id === 'home') {
    return { x: HOME_PIN.x + HOME_PIN.w / 2, y: HOME_PIN.y + 4 };
  }
  if (id === 'guestbook') {
    return { x: GUESTBOOK_PIN.x + GUESTBOOK_PIN.w / 2, y: GUESTBOOK_PIN.y + 4 };
  }
  const ex = EXHIBITS.find((e) => e.id === id);
  if (!ex) return { x: 800, y: 550 };
  return { x: ex.pin.x + ex.pin.w / 2, y: ex.pin.y + 4 };
}

function buildSaggingString(
  from: { x: number; y: number },
  to: { x: number; y: number },
): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  // Real twine gravity sag downward
  const sag = Math.min(92, Math.max(32, dist * 0.17));
  const c1x = from.x + dx * 0.32;
  const c1y = from.y + dy * 0.2 + sag;
  const c2x = from.x + dx * 0.68;
  const c2y = to.y - dy * 0.12 + sag;
  return `M ${from.x} ${from.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${to.x} ${to.y}`;
}

function computeFitView(
  rect: { x: number; y: number; w: number; h: number },
  vpW: number,
  vpH: number,
  padTop = 58,
  padBottom = 56,
  padX = 20,
): ViewState {
  const availW = Math.max(220, vpW - padX * 2);
  const availH = Math.max(220, vpH - padTop - padBottom);
  const scale = Math.max(
    MIN_SCALE,
    Math.min(MAX_SCALE, Math.min(availW / rect.w, availH / rect.h)),
  );
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  return {
    scale,
    x: vpW / 2 - cx * scale,
    y: padTop + availH / 2 - cy * scale,
  };
}

function computeFitScale(vpW: number, vpH: number): number {
  return Math.max(
    MIN_SCALE,
    Math.min(
      MAX_SCALE,
      Math.min(vpW / BOARD_SIZE.width, vpH / BOARD_SIZE.height) * 0.94,
    ),
  );
}

function getMinScale(vpW: number, vpH: number): number {
  if (vpW < 768) {
    return Math.max(
      0.24,
      Math.min(vpW / BOARD_SIZE.width, vpH / BOARD_SIZE.height) * 0.95,
    );
  }
  return computeFitScale(vpW, vpH) * 0.95;
}

function computeHomeView(vpW: number, vpH: number): ViewState {
  if (vpW < 768) {
    return computeFitView(
      { x: HOME_PIN.x - 115, y: HOME_PIN.y - 48, w: HOME_PIN.w + 205, h: 420 },
      vpW,
      vpH,
      64,
      60,
      14,
    );
  }
  const scale = computeFitScale(vpW, vpH);
  const cx = BOARD_SIZE.width / 2;
  const cy = BOARD_SIZE.height / 2;
  return {
    scale,
    x: vpW / 2 - cx * scale,
    y: vpH / 2 - cy * scale,
  };
}

function computeSpotlightView(exhibit: Exhibit, vpW: number, vpH: number): ViewState {
  const cardH = exhibit.pin.paperKind === 'polaroid' ? 148 : 112;
  const cx = exhibit.pin.x + exhibit.pin.w / 2;
  const cy = exhibit.pin.y + cardH / 2;
  if (vpW < 768) {
    const scale = Math.min(1.18, Math.max(0.86, (vpW - 56) / exhibit.pin.w));
    // Place spotlighted paper cleanly in the upper third above the ASCII terminal
    return {
      scale,
      x: vpW / 2 - cx * scale,
      y: vpH * 0.21 - cy * scale,
    };
  }
  const scale = Math.min(1.32, Math.max(1.0, (vpW * 0.36) / exhibit.pin.w));
  // Place spotlighted paper cleanly to the left of the ASCII terminal on desktop
  return {
    scale,
    x: vpW * 0.34 - cx * scale,
    y: vpH * 0.5 - cy * scale,
  };
}

function clampView(view: ViewState, vpW: number, vpH: number, elastic = false): ViewState {
  const minZoom = getMinScale(vpW, vpH);
  const scale = elastic
    ? Math.max(minZoom * 0.92, Math.min(MAX_SCALE * 1.08, view.scale))
    : Math.max(minZoom, Math.min(MAX_SCALE, view.scale));
  const boardW = BOARD_SIZE.width * scale;
  const boardH = BOARD_SIZE.height * scale;
  const slack = elastic ? 56 : 0;
  const edgePad = 40;

  let minX = vpW - boardW - edgePad;
  let maxX = edgePad;
  if (boardW < vpW) {
    const center = (vpW - boardW) / 2;
    minX = center - 48;
    maxX = center + 48;
  }

  let minY = vpH - boardH - edgePad;
  let maxY = edgePad;
  if (boardH < vpH) {
    const center = (vpH - boardH) / 2;
    minY = center - 48;
    maxY = center + 48;
  }

  return {
    scale,
    x: Math.max(minX - slack, Math.min(maxX + slack, view.x)),
    y: Math.max(minY - slack, Math.min(maxY + slack, view.y)),
  };
}

function PortraitPolaroid({ spotlighted }: { spotlighted: boolean }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="paper-polaroid relative shrink-0 -rotate-2 p-1.5 pb-4">
      <div className="relative h-[86px] w-[74px] overflow-hidden bg-[#1D1A16]">
        {!failed ? (
          <img
            src={IDENTITY.portrait}
            alt={IDENTITY.displayName}
            loading="eager"
            onError={() => setFailed(true)}
            className={[
              'h-full w-full object-cover object-top transition-[filter,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
              spotlighted
                ? 'scale-[1.03] grayscale-0 contrast-100'
                : 'grayscale contrast-[1.08] group-hover:scale-[1.02] group-hover:grayscale-0',
            ].join(' ')}
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-display text-lg text-[#F4EFE6]">
            {IDENTITY.monogram}
          </span>
        )}
      </div>
      <span className="mt-1 block text-center font-quote text-[10px] italic leading-none text-[#4A3D31]">
        Primary Subject
      </span>
    </div>
  );
}

function EvidencePolaroidThumb({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex h-[64px] w-full items-center justify-center bg-[#211D18] font-mono text-[9px] text-[#A89F91]">
        NO PRINT
      </div>
    );
  }
  return (
    <div className="flex h-[64px] w-full items-center justify-center overflow-hidden bg-[#1D1A16]">
      <img
        src={src}
        alt={alt}
        loading="eager"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain grayscale contrast-[1.06] transition-[filter] duration-300 group-hover:grayscale-0"
      />
    </div>
  );
}

function getPaperClass(kind: PinSpec['paperKind']): string {
  switch (kind) {
    case 'memo':
      return 'paper-memo';
    case 'manila':
      return 'paper-manila';
    case 'polaroid':
      return 'paper-polaroid';
    default:
      return 'paper-clipping';
  }
}

export function CaseBoardCanvas({
  lit,
  selectedExhibitId,
  focusRequest,
  onSelectExhibit,
  onToggleLight,
  onOpenPuzzle,
  onOpenContact,
  onOpenBio,
  onDismissSpotlight,
  onToast,
}: CaseBoardCanvasProps) {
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

  const [hoverId, setHoverId] = useState<string | null>(null);
  const [epigraphIdx, setEpigraphIdx] = useState(0);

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

  // Initial board framing
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const init = computeHomeView(vp.clientWidth, vp.clientHeight);
    viewRef.current = init;
    applyTransform(init);

    const onResize = () => {
      if (!viewportRef.current) return;
      const w = viewportRef.current.clientWidth;
      const h = viewportRef.current.clientHeight;
      if (w >= 768) {
        const fitted = computeHomeView(w, h);
        viewRef.current = fitted;
        applyTransform(fitted);
      } else {
        const clamped = clampView(viewRef.current, w, h, false);
        viewRef.current = clamped;
        applyTransform(clamped);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      stopAnim();
    };
  }, [applyTransform, stopAnim]);

  // Camera glide when spotlighting an exhibit or focusing Guestbook/Home
  useEffect(() => {
    if (focusRequest.nonce === 0) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const vpW = vp.clientWidth;
    const vpH = vp.clientHeight;
    let next: ViewState;

    if (focusRequest.target === 'home') {
      next = computeHomeView(vpW, vpH);
    } else if (focusRequest.target === 'guestbook') {
      next = computeFitView(
        {
          x: GUESTBOOK_PIN.x - 24,
          y: GUESTBOOK_PIN.y - 24,
          w: GUESTBOOK_PIN.w + 48,
          h: 276,
        },
        vpW,
        vpH,
        64,
        48,
        16,
      );
    } else {
      const exhibit = EXHIBITS.find((e) => e.id === focusRequest.target);
      next = exhibit ? computeSpotlightView(exhibit, vpW, vpH) : computeHomeView(vpW, vpH);
    }

    velocityRef.current = { vx: 0, vy: 0 };
    targetRef.current = next;
    if (reducedMotion) {
      viewRef.current = next;
      targetRef.current = null;
      applyTransform(next);
      return;
    }
    startAnim();
  }, [focusRequest, reducedMotion, applyTransform, startAnim]);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setEpigraphIdx((i) => (i + 1) % IDENTITY.epigraphs.length);
    }, 8500);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const activeFocusId = selectedExhibitId ?? hoverId;
  const { highlightedThreads, linkedNodes } = useMemo(() => {
    const tSet = new Set<string>();
    const nSet = new Set<string>();
    if (!activeFocusId) return { highlightedThreads: tSet, linkedNodes: nSet };
    nSet.add(activeFocusId);
    for (const thread of BOARD_THREADS) {
      if (thread.from === activeFocusId || thread.to === activeFocusId) {
        tSet.add(thread.id);
        nSet.add(thread.from);
        nSet.add(thread.to);
      }
    }
    return { highlightedThreads: tSet, linkedNodes: nSet };
  }, [activeFocusId]);

  const stringPaths = useMemo(
    () =>
      BOARD_THREADS.map((t) => ({
        ...t,
        d: buildSaggingString(getPinAnchor(t.from), getPinAnchor(t.to)),
      })),
    [],
  );

  // Pointer pan + pinch zoom (deferred setPointerCapture so clicks ALWAYS fire on child papers)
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
      const minZoom = getMinScale(vpW, vpH);
      const nextScale = Math.max(minZoom * 0.92, Math.min(MAX_SCALE * 1.08, desiredScale));
      const worldX = (pinchRef.current.midX - cur.x) / cur.scale;
      const worldY = (pinchRef.current.midY - cur.y) / cur.scale;
      const next = clampView(
        { scale: nextScale, x: midX - worldX * nextScale, y: midY - worldY * nextScale },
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
        // Ignore
      }
    }

    const next = clampView(
      { x: viewRef.current.x + dx, y: viewRef.current.y + dy, scale: viewRef.current.scale },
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
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (pointersRef.current.size === 0) {
      isDraggingRef.current = false;
      startAnim();
    }
  };

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetRef.current = null;
      velocityRef.current = { vx: 0, vy: 0 };
      const cur = viewRef.current;
      const factor = e.deltaY > 0 ? 0.92 : 1.08;
      const minZoom = getMinScale(vp.clientWidth, vp.clientHeight);
      const nextScale = Math.max(minZoom, Math.min(MAX_SCALE, cur.scale * factor));
      const rect = vp.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const worldX = (px - cur.x) / cur.scale;
      const worldY = (py - cur.y) / cur.scale;
      const clamped = clampView(
        { scale: nextScale, x: px - worldX * nextScale, y: py - worldY * nextScale },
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

  const isSpotlightMode = selectedExhibitId !== null;

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={() => {
        if (dragMovedRef.current <= DRAG_THRESHOLD && isSpotlightMode) {
          onDismissSpotlight();
        }
      }}
      className="relative h-full w-full cursor-grab overflow-hidden bg-[#070707] touch-none active:cursor-grabbing"
      style={{
        backgroundImage:
          'radial-gradient(rgba(255,255,255,0.018) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      <div
        ref={boardRef}
        className="case-board-surface absolute left-0 top-0 border-[16px] border-[#221C18]"
        style={{
          width: `${BOARD_SIZE.width}px`,
          height: `${BOARD_SIZE.height}px`,
          transformOrigin: '0 0',
          willChange: 'transform',
          borderTopColor: '#362D25',
          boxShadow:
            'inset 0 2px 0 rgba(253, 230, 138, 0.14), inset 0 0 42px rgba(0, 0, 0, 0.72), 0 38px 110px rgba(0, 0, 0, 0.96), 0 0 0 1px rgba(255, 255, 255, 0.06)',
        }}
      >
        {/* Overhead hanging wire, brighter tungsten bulb, and interactive pull-chain */}
        <div className="pointer-events-none absolute left-1/2 -top-[132px] z-30 flex -translate-x-1/2 items-start">
          <div aria-hidden="true" className="flex flex-col items-center">
            <span className="h-[90px] w-[2px] bg-[#24201C]" />
            <span className="h-3.5 w-5 rounded-t-[2px] border border-[#3B332C] bg-[#1C1814]" />
            <span
              className="h-7 w-6 rounded-full border border-[#FDE68A]/85 bg-[#FFFBEB]"
              style={{
                boxShadow:
                  '0 0 28px rgba(253, 230, 138, 0.92), 0 0 88px rgba(245, 158, 11, 0.56), 0 32px 170px rgba(253, 224, 150, 0.36)',
              }}
            />
          </div>
          <div className="ml-2 mt-[96px]">
            <PullChain
              lit={lit}
              onPull={onToggleLight}
              variant="board"
              reducedMotion={reducedMotion}
            />
          </div>
        </div>
        {/* Subtle chalk/ink zone headers on the slate board */}
        <svg
          width={BOARD_SIZE.width}
          height={BOARD_SIZE.height}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <text x="180" y="72" fill="rgba(244,239,230,0.22)" fontSize="11" letterSpacing="3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            // PROJECTS
          </text>
          <text x="610" y="200" fill="rgba(244,239,230,0.22)" fontSize="11" letterSpacing="3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            // ACHIEVEMENTS
          </text>
          <text x="1120" y="340" fill="rgba(244,239,230,0.22)" fontSize="11" letterSpacing="3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            // LEADERSHIP
          </text>
          <text x="160" y="848" fill="rgba(244,239,230,0.22)" fontSize="11" letterSpacing="3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            // MEDIA &amp; WRITING
          </text>
        </svg>

        {/* Concert spotlight dim layer inside board plane so the selected paper + connected strings rise above it */}
        <div
          aria-hidden="true"
          onClick={(e) => {
            e.stopPropagation();
            if (dragMovedRef.current <= DRAG_THRESHOLD) onDismissSpotlight();
          }}
          className="absolute -inset-[800px]"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.88)',
            opacity: isSpotlightMode ? 1 : 0,
            pointerEvents: isSpotlightMode ? 'auto' : 'none',
            zIndex: 20,
            transition: 'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {/* Sagging gravity strings (crimson-rust twine) */}
        <svg
          width={BOARD_SIZE.width}
          height={BOARD_SIZE.height}
          className="pointer-events-none absolute inset-0"
          style={{ zIndex: isSpotlightMode ? 24 : 5 }}
          aria-hidden="true"
        >
          {stringPaths.map((thread, idx) => {
            const isHighlighted = highlightedThreads.has(thread.id);
            const hasFocus = activeFocusId !== null;
            return (
              <motion.path
                key={thread.id}
                d={thread.d}
                pathLength={1}
                strokeDasharray={1}
                fill="none"
                stroke={
                  isHighlighted
                    ? '#DC2626'
                    : idx % 2 === 0
                      ? '#991B1B'
                      : '#C2410C'
                }
                strokeWidth={isHighlighted ? 1.7 : 1.2}
                initial={reducedMotion ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                animate={{
                  strokeDashoffset: 0,
                  strokeOpacity: isHighlighted
                    ? isSpotlightMode
                      ? 0.55
                      : 0.95
                    : hasFocus
                      ? isSpotlightMode
                        ? 0.08
                        : 0.22
                      : 0.55,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        strokeDashoffset: { duration: 1.0, ease: EASE_OUT },
                        strokeOpacity: { duration: 0.2, ease: EASE_OUT },
                      }
                }
              />
            );
          })}
        </svg>

        {/* ── CENTRAL SUBJECT FILE (HOME: 610, 390) ── */}
        <article
          onMouseEnter={() => setHoverId('home')}
          onMouseLeave={() => setHoverId((prev) => (prev === 'home' ? null : prev))}
          style={{
            left: `${HOME_PIN.x}px`,
            top: `${HOME_PIN.y}px`,
            width: `${HOME_PIN.w}px`,
            transform: `rotate(${HOME_PIN.tilt}deg)`,
            zIndex: hoverId === 'home' ? 18 : 10,
            opacity: isSpotlightMode ? 0.14 : 1,
            transition:
              'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="paper-dossier paper-grain group absolute max-h-[224px] p-3.5"
        >
          <span
            aria-hidden="true"
            className="pushpin pushpin-crimson absolute left-1/2 top-0.5 -translate-x-1/2 -translate-y-1/2"
          />

          <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] tracking-[0.08em] text-[#5C4E3F]">
            <span>SUBJECT // PRIMARY DOSSIER</span>
            <span>{IDENTITY.location.toUpperCase()}</span>
          </div>

          <div className="flex items-start gap-3">
            <PortraitPolaroid spotlighted={hoverId === 'home'} />

            <div className="min-w-0 flex-1">
              {/* Name circled lightly in red ink */}
              <div className="relative inline-block">
                <svg
                  viewBox="0 0 220 46"
                  fill="none"
                  className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)]"
                  aria-hidden="true"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M14 9 C 65 1, 168 1, 206 14 C 222 21, 212 39, 145 42 C 74 45, 16 40, 8 27 C 4 19, 18 11, 48 6"
                    stroke="#B91C1C"
                    strokeWidth="1.6"
                    strokeOpacity="0.72"
                    strokeLinecap="round"
                  />
                </svg>
                <h1 className="relative font-display text-[13px] font-bold leading-[1.18] tracking-[0.03em] text-[#1B140E]">
                  {IDENTITY.fullName}
                </h1>
              </div>

              <p className="mt-1 font-mono text-[9.5px] font-semibold text-[#5C4E3F]">
                {IDENTITY.brand}
              </p>

              <p className="mt-1.5 text-[11px] leading-[1.32] text-[#2A2018]">
                {IDENTITY.subtitle.split('. Led ')[0]}.
                <br />
                Led {IDENTITY.subtitle.split('. Led ')[1]}
              </p>
            </div>
          </div>

          <p className="mt-2 truncate font-mono text-[9.5px] text-[#5C4E3F]">
            {IDENTITY.proofChips.join(' · ')}
          </p>

          <p className="mt-1 font-quote text-[11px] italic leading-[1.2] text-[#4A3D31]">
            “{IDENTITY.epigraphs[epigraphIdx]}”
          </p>
        </article>

        {/* ── PHYSICAL PINNED EXHIBITS (REDACTED DEFAULT STATE) ── */}
        {EXHIBITS.map((exhibit) => {
          const pin = exhibit.pin;
          const isSelected = selectedExhibitId === exhibit.id;
          const isLinked = !isSpotlightMode && hoverId !== null && linkedNodes.has(exhibit.id);
          const isHovered = hoverId === exhibit.id;
          const isPolaroid = pin.paperKind === 'polaroid';

          return (
            <button
              key={exhibit.id}
              type="button"
              onMouseEnter={() => setHoverId(exhibit.id)}
              onMouseLeave={() => setHoverId((prev) => (prev === exhibit.id ? null : prev))}
              onClick={(e) => {
                e.stopPropagation();
                if (dragMovedRef.current > DRAG_THRESHOLD) return;
                onSelectExhibit(exhibit);
              }}
              style={{
                left: `${pin.x}px`,
                top: `${pin.y}px`,
                width: `${pin.w}px`,
                zIndex: isSelected ? 40 : isHovered ? 18 : 10,
                transform: isSelected
                  ? 'rotate(0deg) scale(1.04)'
                  : isHovered
                    ? `rotate(${pin.tilt * 0.4}deg) translateY(-4px) scale(1.015)`
                    : `rotate(${pin.tilt}deg)`,
                opacity: isSpotlightMode && !isSelected ? 0.16 : 1,
                boxShadow: isSelected
                  ? '0 0 0 1px rgba(255,232,196,0.45), 0 0 80px rgba(255,214,150,0.28), 0 28px 60px rgba(0,0,0,0.85)'
                  : undefined,
                transition:
                  'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={[
                getPaperClass(pin.paperKind),
                'paper-grain paper-lift group absolute flex flex-col text-left',
                isPolaroid ? 'p-2 pb-2.5' : 'px-3 py-2.5',
                isLinked ? 'ring-1 ring-[#B91C1C]/70' : '',
              ].join(' ')}
            >
              {/* Top-center pushpin */}
              <span
                aria-hidden="true"
                className={[
                  'pushpin absolute left-1/2 top-0.5 -translate-x-1/2 -translate-y-1/2',
                  pin.pinColor === 'brass' ? 'pushpin-brass' : 'pushpin-crimson',
                ].join(' ')}
              />

              {isPolaroid ? (
                <>
                  <EvidencePolaroidThumb src={exhibit.image} alt={exhibit.title} />
                  <span className="mt-1.5 block font-mono text-[8.5px] tracking-[0.06em] text-[#6B5A49]">
                    {exhibit.stamp}
                  </span>
                  <span className="mt-0.5 block font-quote text-[13px] italic font-semibold leading-tight text-[#1B140E]">
                    {exhibit.title}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-mono text-[8.5px] font-semibold tracking-[0.08em] text-[#7C2D12]">
                    {exhibit.stamp}
                  </span>
                  <span className="mt-1 block font-display text-[11.5px] font-bold leading-[1.2] text-[#1B140E]">
                    {exhibit.title}
                  </span>

                  {/* Redacted evidence lines (no full paragraphs dumped on board) */}
                  <span className="mt-2 space-y-1.5" aria-hidden="true">
                    <span className="flex items-center gap-1.5">
                      <span className="redact-bar w-[58%]" />
                      <span className="redact-ghost flex-1" />
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="redact-ghost w-[26%]" />
                      <span className="redact-bar flex-1" />
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="redact-bar w-[42%]" />
                      <span className="redact-ghost w-[36%]" />
                    </span>
                  </span>
                </>
              )}
            </button>
          );
        })}

        {/* ── SECRET EASTER EGG: TORN MEMO MARKED "?" (498, 518) ── */}
        <button
          type="button"
          aria-label="Open Evidence Puzzle"
          title="?"
          onMouseEnter={() => setHoverId('puzzle-egg')}
          onMouseLeave={() => setHoverId((prev) => (prev === 'puzzle-egg' ? null : prev))}
          onClick={(e) => {
            e.stopPropagation();
            if (dragMovedRef.current > DRAG_THRESHOLD) return;
            onOpenPuzzle();
          }}
          style={{
            left: '498px',
            top: '518px',
            width: '58px',
            height: '62px',
            zIndex: hoverId === 'puzzle-egg' ? 18 : 10,
            transform:
              hoverId === 'puzzle-egg'
                ? 'rotate(-2deg) translateY(-4px) scale(1.06)'
                : 'rotate(-5deg)',
            opacity: isSpotlightMode ? 0.14 : 1,
            transition:
              'transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="paper-memo paper-grain paper-lift touch-hit-expand absolute flex items-center justify-center focus:outline-none"
        >
          <span
            aria-hidden="true"
            className="pushpin pushpin-crimson absolute left-1/2 top-0.5 -translate-x-1/2 -translate-y-1/2"
          />
          <span className="font-quote text-[26px] font-semibold leading-none text-[#991B1B]/65">
            ?
          </span>
        </button>

        {/* ── PINNED CONTACT & SOCIALS PAPER (1372, 375) ── */}
        <button
          type="button"
          aria-label="Open Contact and Social Handles"
          onMouseEnter={() => setHoverId('contact-paper')}
          onMouseLeave={() => setHoverId((prev) => (prev === 'contact-paper' ? null : prev))}
          onClick={(e) => {
            e.stopPropagation();
            if (dragMovedRef.current > DRAG_THRESHOLD) return;
            onOpenContact();
          }}
          style={{
            left: '1372px',
            top: '375px',
            width: '188px',
            zIndex: hoverId === 'contact-paper' ? 18 : 10,
            transform:
              hoverId === 'contact-paper'
                ? 'rotate(-0.9deg) translateY(-4px) scale(1.015)'
                : 'rotate(-2.2deg)',
            opacity: isSpotlightMode ? 0.14 : 1,
            transition:
              'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="paper-manila paper-grain paper-lift absolute flex flex-col px-3 py-2.5 text-left focus:outline-none"
        >
          <span
            aria-hidden="true"
            className="pushpin pushpin-brass absolute left-1/2 top-0.5 -translate-x-1/2 -translate-y-1/2"
          />
          <span className="font-mono text-[8.5px] font-semibold tracking-[0.08em] text-[#7C2D12]">
            FILE // CONTACT
          </span>
          <span className="mt-1 block font-display text-[11.5px] font-bold leading-[1.2] text-[#1B140E]">
            Contact &amp; Socials
          </span>
          <span className="mt-2 space-y-1.5" aria-hidden="true">
            <span className="flex items-center gap-1.5">
              <span className="redact-bar w-[52%]" />
              <span className="redact-ghost flex-1" />
            </span>
            <span className="flex items-center gap-1.5">
              <span className="redact-ghost w-[28%]" />
              <span className="redact-bar flex-1" />
            </span>
            <span className="flex items-center gap-1.5">
              <span className="redact-bar w-[44%]" />
              <span className="redact-ghost w-[34%]" />
            </span>
          </span>
        </button>

        {/* ── STANDOUT PINNED NOTE: PERSON OF INTEREST (505, 626) ── */}
        <button
          type="button"
          aria-label="Open Bio — Person of Interest"
          onMouseEnter={() => setHoverId('bio-note')}
          onMouseLeave={() => setHoverId((prev) => (prev === 'bio-note' ? null : prev))}
          onClick={(e) => {
            e.stopPropagation();
            if (dragMovedRef.current > DRAG_THRESHOLD) return;
            onOpenBio();
          }}
          style={{
            left: '505px',
            top: '626px',
            width: '255px',
            zIndex: hoverId === 'bio-note' ? 18 : 11,
            transform:
              hoverId === 'bio-note'
                ? 'rotate(0deg) translateY(-4px) scale(1.02)'
                : 'rotate(-1.2deg)',
            opacity: isSpotlightMode ? 0.14 : 1,
            transition:
              'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="paper-dossier paper-grain paper-lift absolute flex flex-col px-3.5 py-2.5 text-left focus:outline-none"
        >
          <span
            aria-hidden="true"
            className="pushpin pushpin-crimson absolute left-1/2 top-0.5 -translate-x-1/2 -translate-y-1/2"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="border border-[#B91C1C]/65 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.08em] text-[#B91C1C]">
              PERSON OF INTEREST
            </span>
            <span className="font-mono text-[8.5px] font-medium tracking-[0.04em] text-[#5C4E3F]">
              [ OPEN DOSSIER ]
            </span>
          </div>
          <span className="mt-2 block font-display text-[14px] font-bold leading-[1.2] text-[#1B140E]">
            So, who is Paul?
          </span>
        </button>

        {/* ── GUESTBOOK ARCHIVAL PAPER SHEET (790, 630) ── */}
        <div
          className="absolute"
          style={{
            left: `${GUESTBOOK_PIN.x}px`,
            top: `${GUESTBOOK_PIN.y}px`,
            width: `${GUESTBOOK_PIN.w}px`,
            zIndex: isSpotlightMode ? 12 : 10,
          }}
        >
          <GuestbookSheet
            variant="pin"
            highlighted={hoverId === 'guestbook'}
            dimmed={isSpotlightMode}
            onEnter={() => setHoverId('guestbook')}
            onLeave={() => setHoverId((prev) => (prev === 'guestbook' ? null : prev))}
            onToast={onToast}
          />
        </div>
      </div>

      {/* Brighter overhead warm tungsten bulb spotlight cone & gentle outer vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 84% 78% at 50% 42%, rgba(255,226,174,0.16) 0%, rgba(255,214,150,0.06) 36%, rgba(0,0,0,0.12) 64%, rgba(0,0,0,0.62) 100%)',
        }}
      />
    </div>
  );
}
