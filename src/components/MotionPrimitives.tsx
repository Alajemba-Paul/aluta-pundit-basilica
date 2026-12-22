import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/usePreferences';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Blueprint wireframe bounding box visible strictly during Agentic Build assembly */
export function BlueprintFrame({
  children,
  assembling,
  coord,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  assembling: boolean;
  coord: string;
  delay?: number;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className={`relative ${className}`}>
      {assembling && !reducedMotion && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className="pointer-events-none absolute -inset-2 z-20 rounded-sm border border-dashed border-[#E0533C]/55"
        >
          {/* Corner handles */}
          <span className="absolute -left-1 -top-1 h-2 w-2 bg-[#E0533C]" />
          <span className="absolute -right-1 -top-1 h-2 w-2 bg-[#E0533C]" />
          <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-[#E0533C]" />
          <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-[#E0533C]" />
          <span className="absolute -top-5 left-0 font-mono text-[9px] text-[#E0533C]">
            {coord}
          </span>
        </motion.div>
      )}

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
        animate={
          assembling && !reducedMotion
            ? { opacity: 0.4, clipPath: 'inset(0 0 30% 0)' }
            : { opacity: 1, clipPath: 'inset(0 0 0% 0)' }
        }
        transition={{ duration: 0.48, delay: assembling ? 0 : delay, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** 3D Tilt + Cursor Glare card for featured projects */
export function TiltProjectCard({
  children,
  onClick,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={ref}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.active
          ? 'transform 60ms linear'
          : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-lg bg-[var(--surface)] p-5 text-left transition-colors active:scale-[0.985] ${className}`}
    >
      {/* Subtle cursor glare overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(212, 175, 55, 0.09), transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/** Number pop-in counter for key portfolio metrics */
export function AnimatedMetric({
  value,
  suffix,
  label,
}: {
  value: number;
  suffix: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(reducedMotion ? value : 0);

  useEffect(() => {
    if (!inView || reducedMotion) {
      if (reducedMotion) setDisplay(value);
      return;
    }
    const start = performance.now();
    const dur = 820;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reducedMotion]);

  return (
    <div ref={ref} className="min-w-0">
      <p className="font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)] sm:text-3xl">
        {display}
        <span className="text-[#D4AF37]">{suffix}</span>
      </p>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">{label}</p>
    </div>
  );
}

/** External link with Arrow Opening Reveal on hover/tap */
export function ArrowLink({
  href,
  label,
  className = '',
  onClick,
}: {
  href: string;
  label: string;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={`press-97 group inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:text-[#D4AF37] ${className}`}
    >
      <span>{label}</span>
      <span className="relative inline-flex h-3.5 w-3.5 overflow-hidden">
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </a>
  );
}

/** Skeleton Loader → Blurred Cross-fade Reveal for exhibit images */
export function ArchivalImage({
  src,
  alt,
  caption,
  onClick,
  aspect = 'aspect-[16/10]',
}: {
  src: string;
  alt: string;
  caption?: string;
  onClick?: () => void;
  aspect?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <figure className="overflow-hidden rounded-md bg-[var(--surface-subtle)]">
      <button
        type="button"
        onClick={onClick}
        className={`relative block w-full overflow-hidden text-left ${aspect}`}
      >
        {!loaded && <div className="skeleton-surface absolute inset-0" />}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-all duration-300 ease-out ${
            loaded ? 'scale-100 opacity-100 blur-0' : 'scale-[1.02] opacity-0 blur-[6px]'
          }`}
        />
      </button>
      {caption && (
        <figcaption className="px-3 py-2 text-xs text-[var(--text-secondary)]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Theme toggle switch whose knob stretches 12% area-preservingly when sliding */
export function ThemeToggle({
  isDark,
  onToggle,
}: {
  isDark: boolean;
  onToggle: () => void;
}) {
  const [sliding, setSliding] = useState(false);

  const handleClick = () => {
    setSliding(true);
    onToggle();
    window.setTimeout(() => setSliding(false), 180);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className="press-97 relative flex h-7 w-12 items-center rounded-full bg-[var(--surface-subtle)] p-1 transition-colors"
    >
      <motion.span
        layout
        transition={{ duration: 0.22, ease: [0.65, 0, 0.35, 1] }}
        animate={{
          scaleX: sliding ? 1.12 : 1,
          scaleY: sliding ? 0.89 : 1,
        }}
        className="h-5 w-5 rounded-full bg-[var(--text-primary)] shadow-sm"
        style={{
          marginLeft: isDark ? 0 : 'auto',
          marginRight: isDark ? 'auto' : 0,
        }}
      />
    </button>
  );
}
