import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Maximize2, X } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';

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
    <figure className="group overflow-hidden rounded-xl border border-imperial-gold/25 bg-black/5 dark:bg-black/30">
      <button
        type="button"
        onClick={onZoom}
        className="relative block w-full overflow-hidden text-left"
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="max-h-64 w-full object-cover transition-transform duration-300 ease-out-strong group-hover:scale-[1.02]"
        />
        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
          <Maximize2 className="h-3 w-3" />
          Zoom
        </span>
      </button>
      {caption && (
        <figcaption className="px-3 py-2 font-serif text-xs italic text-[#4B4132] dark:text-[#F5EFE2]/75">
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
          {/* Subtle backdrop for mobile tap-to-close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => selectExhibit(null)}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px] md:bg-black/10"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0, transform: 'translateY(24px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(18px)' }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="glass-surface safe-bottom fixed bottom-0 left-0 right-0 z-50 flex max-h-[82dvh] flex-col rounded-t-2xl md:bottom-20 md:left-auto md:right-5 md:top-20 md:max-h-none md:w-[410px] md:rounded-2xl"
          >
            {/* Mobile grab handle */}
            <div className="flex justify-center pb-1 pt-2.5 md:hidden">
              <div className="h-1 w-10 rounded-full bg-imperial-gold/45" />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-imperial-gold/20 px-5 pb-3.5 pt-2 md:pt-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {selected.badge && (
                    <span className="rounded-full border border-imperial-gold/45 bg-imperial-gold/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-imperial-deep dark:text-imperial-bright">
                      {selected.badge}
                    </span>
                  )}
                  {selected.period && (
                    <span className="tabular-nums text-[11px] font-medium text-[#6B5D4A] dark:text-[#F5EFE2]/60">
                      {selected.period}
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-[#1F1B16] dark:text-[#F5EFE2]">
                  {selected.title}
                </h2>
                <p className="font-serif text-sm italic text-[#635540] dark:text-[#F5EFE2]/75">
                  {selected.role} · {selected.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectExhibit(null)}
                aria-label="Close exhibit details"
                className="press-scale flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-imperial-gold/30 text-[#4B4132] hover:bg-imperial-gold/15 dark:text-[#F5EFE2]/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="sheet-scroll flex-1 space-y-4 px-5 py-4">
              <p className="max-w-[65ch] text-sm leading-relaxed text-[#2C251C] dark:text-[#F5EFE2]/90">
                {selected.summary}
              </p>

              {/* Primary lazy image */}
              {selected.image && (
                <SafeImage
                  src={selected.image}
                  alt={selected.imageCaption ?? selected.title}
                  caption={selected.imageCaption}
                  onZoom={() =>
                    openLightbox(selected.image!, selected.imageCaption ?? selected.title)
                  }
                />
              )}

              {/* Additional gallery items */}
              {selected.gallery?.map((item) => (
                <SafeImage
                  key={item.src}
                  src={item.src}
                  alt={item.alt}
                  caption={item.caption}
                  onZoom={() => openLightbox(item.src, item.caption)}
                />
              ))}

              {/* Key Highlights */}
              {selected.details.length > 0 && (
                <ul className="space-y-2 border-t border-imperial-gold/15 pt-3.5 text-sm leading-relaxed text-[#3B3226] dark:text-[#F5EFE2]/80">
                  {selected.details.map((line, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-imperial-gold" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Tags */}
              {selected.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selected.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-imperial-gold/25 bg-imperial-gold/10 px-2 py-0.5 text-[11px] font-medium text-[#5A471E] dark:text-[#F0D060]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Action Links */}
            {selected.links && selected.links.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-imperial-gold/20 px-5 py-3.5">
                {selected.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press-scale inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-imperial-gold/55 bg-imperial-gold/20 px-4 py-2.5 text-xs font-semibold tracking-wide text-[#2A2008] hover:bg-imperial-gold/30 dark:text-[#FFF0B8]"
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
