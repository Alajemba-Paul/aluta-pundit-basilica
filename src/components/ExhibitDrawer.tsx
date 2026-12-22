import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Maximize2, X } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';
import { WireframeObject } from './WireframeObject';

function SafeImage({
  src,
  alt,
  caption,
  onZoom,
}: {
  src: string;
  alt: string;
  caption?: string;
  onZoom: () => void;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <figure className="group overflow-hidden rounded-xl border border-[var(--hairline)] bg-[#1B140E]/5 dark:bg-white/[0.04]">
      <button type="button" onClick={onZoom} className="relative block w-full overflow-hidden text-left">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="max-h-64 w-full object-cover transition-transform duration-300 ease-out-strong group-hover:scale-[1.02]"
        />
        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
          <Maximize2 className="h-3 w-3" />
          Zoom
        </span>
      </button>
      {caption && (
        <figcaption className="px-3 py-2 font-serif text-xs italic text-[var(--text-secondary)]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function ExhibitDrawer() {
  const selected = useMuseumStore((s) => s.selectedExhibit);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const openLightbox = useMuseumStore((s) => s.openLightbox);
  const theme = useMuseumStore((s) => s.theme);
  const isDark = theme === 'candlelit-dark';

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') selectExhibit(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, selectExhibit]);

  return (
    <AnimatePresence>
      {selected && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => selectExhibit(null)}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] md:bg-black/15"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0, transform: 'translateY(28px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(20px)' }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="glass-surface safe-bottom fixed bottom-0 left-0 right-0 z-50 flex max-h-[82dvh] flex-col rounded-t-2xl md:bottom-20 md:left-auto md:right-5 md:top-[198px] md:max-h-none md:w-[400px] md:rounded-2xl"
          >
            <div className="flex justify-center pb-1 pt-2.5 md:hidden">
              <div className="h-1 w-10 rounded-full bg-imperial-gold/45" />
            </div>

            <div className="flex items-start justify-between gap-3 border-b border-[var(--hairline)] px-5 pb-3.5 pt-2 md:pt-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {selected.badge && (
                    <span className="rounded-full border border-imperial-gold/45 bg-imperial-gold/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-imperial-deep dark:text-imperial-gold">
                      {selected.badge}
                    </span>
                  )}
                  {selected.period && (
                    <span className="tabular-nums text-[11px] font-medium text-[var(--text-secondary)]">
                      {selected.period}
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {selected.title}
                </h2>
                <p className="font-serif text-sm italic text-[var(--text-secondary)]">
                  {selected.role} · {selected.subtitle}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => selectExhibit(null)}
                aria-label="Close exhibit details"
                className="hairline-border flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)]"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="sheet-scroll flex-1 space-y-4 px-5 py-4">
              {/* Living 4D Wireframe GLSL Hologram for flagship projects (replaces harsh white logo box) */}
              {selected.wireframeSrc && (
                <div className="relative h-48 w-full overflow-hidden rounded-xl border border-[#D4AF37]/30 bg-[#0B0908]/40 dark:bg-[#0B0908]/70">
                  <WireframeObject
                    src={selected.wireframeSrc}
                    nodeColor="#D4AF37"
                    lineColor={isDark ? '#F5EFE6' : '#1B140E'}
                    scan={0.85}
                    scanSpeed={1.2}
                    glow={0.65}
                    hiddenLines={0.22}
                    topology={0.14}
                    className="h-full w-full"
                  />
                  <span className="pointer-events-none absolute bottom-2 right-2.5 text-[9px] font-medium uppercase tracking-[0.18em] text-[#D4AF37]/80">
                    Drag to inspect · 4D Wireframe
                  </span>
                </div>
              )}

              <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--text-primary)]">
                {selected.summary}
              </p>

              {/* Show flat image only when no wireframeSrc replaces it */}
              {selected.image && !selected.wireframeSrc && (
                <SafeImage
                  src={selected.image}
                  alt={selected.imageCaption ?? selected.title}
                  caption={selected.imageCaption}
                  onZoom={() =>
                    openLightbox(selected.image!, selected.imageCaption ?? selected.title)
                  }
                />
              )}

              {selected.gallery?.map((item) => (
                <SafeImage
                  key={item.src}
                  src={item.src}
                  alt={item.alt}
                  caption={item.caption}
                  onZoom={() => openLightbox(item.src, item.caption)}
                />
              ))}

              {selected.details.length > 0 && (
                <ul className="space-y-2 border-t border-[var(--hairline)] pt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {selected.details.map((line, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-imperial-gold" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}

              {selected.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selected.tags.map((tag) => (
                    <span
                      key={tag}
                      className="hairline-border rounded-md bg-imperial-gold/10 px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {selected.links && selected.links.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-[var(--hairline)] px-5 py-3.5">
                {selected.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold tracking-wide transition-transform active:scale-[0.97]"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
