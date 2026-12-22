import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { type Exhibit } from '../data/museumData';

const WireframeObject = lazy(() => import('./WireframeObject'));

interface ExhibitDrawerProps {
  exhibit: Exhibit | null;
  onClose: () => void;
  onOpenLightbox: (src: string, caption?: string) => void;
}

function DrawerImage({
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
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative block h-48 w-full overflow-hidden rounded-[8px] border border-[rgba(255,255,255,0.08)] bg-[#181B22] text-left"
    >
      {!loaded && <span className="skeleton-shimmer absolute inset-0 block" aria-hidden="true" />}
      <img
        src={src}
        alt={alt}
        loading="eager"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={[
          'h-full w-full object-cover object-top transition-[opacity,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-[4px]',
        ].join(' ')}
      />
      {caption && (
        <span className="absolute inset-x-0 bottom-0 bg-[#0A0B0E]/85 px-3 py-1.5 text-[11px] text-[#F4F1EC]">
          {caption}
        </span>
      )}
    </button>
  );
}

export function ExhibitDrawer({
  exhibit,
  onClose,
  onOpenLightbox,
}: ExhibitDrawerProps) {
  useEffect(() => {
    if (!exhibit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exhibit, onClose]);

  if (!exhibit) return null;

  const isFlagshipWireframe = Boolean(exhibit.wireframeSrc);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:justify-end md:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={exhibit.title}
    >
      {/* Dim backdrop (no blur) */}
      <button
        type="button"
        aria-label="Close details"
        onClick={onClose}
        className="absolute inset-0 bg-[#0A0B0E]/65"
      />

      {/* Drawer panel: strict 6-step order */}
      <aside className="pin-card drawer-enter relative z-10 flex max-h-[86dvh] w-full max-w-md flex-col overflow-hidden md:max-h-[calc(100dvh-2.5rem)] md:w-[400px]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close drawer"
          className="ctrl-press ctrl-hover absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-[8px] border border-[rgba(255,255,255,0.12)] bg-[#121419] text-[#F4F1EC]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <div className="sheet-scroll flex-1 space-y-4 p-4 sm:p-5">
          {/* 1. Photograph OR WireframeObject hologram */}
          {isFlagshipWireframe && exhibit.wireframeSrc ? (
            <div className="relative h-52 w-full overflow-hidden rounded-[8px] border border-[rgba(255,255,255,0.08)] bg-[#0A0B0E] text-[#F4F1EC]">
              <Suspense
                fallback={
                  <div className="skeleton-shimmer flex h-full w-full items-center justify-center text-xs text-[#9C9A95]">
                    Loading wireframe…
                  </div>
                }
              >
                <WireframeObject
                  key={exhibit.id}
                  src={exhibit.wireframeSrc}
                  nodeColor="#D4AF37"
                  glow={0.65}
                  hiddenLines={0.24}
                  topology={0.14}
                  scan={0.85}
                  scanSpeed={1.15}
                  autoRotate={true}
                  autoRotateSpeed={1.4}
                  className="h-full w-full"
                />
              </Suspense>
            </div>
          ) : exhibit.image ? (
            <DrawerImage
              key={exhibit.image}
              src={exhibit.image}
              alt={exhibit.imageCaption ?? exhibit.title}
              caption={exhibit.imageCaption}
              onClick={() => onOpenLightbox(exhibit.image!, exhibit.imageCaption)}
            />
          ) : null}

          {/* 2. Title (Cinzel) */}
          <div className="space-y-1">
            <h2 className="pr-8 font-display text-lg font-semibold leading-snug tracking-[0.03em] text-[#F4F1EC]">
              {exhibit.title}
            </h2>

            {/* 3. Role */}
            <p className="text-xs font-medium text-[#F4F1EC]">{exhibit.role}</p>

            {/* 4. Period */}
            {exhibit.period && (
              <p className="text-xs text-[#9C9A95] tabular-nums">{exhibit.period}</p>
            )}
          </div>

          {/* 5. Plain, concrete verbatim details */}
          <ul className="space-y-2.5 border-t border-[rgba(255,255,255,0.08)] pt-3.5 text-[13px] leading-relaxed text-[#D7D2CA]">
            {exhibit.details.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>

          {/* 6. Primary link(s) */}
          {exhibit.links && exhibit.links.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-1">
              {exhibit.links.map((link, idx) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className={[
                    'ctrl-press link-arrow-group inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-2 text-xs font-semibold',
                    idx === 0
                      ? 'cta-gold-hover bg-[#D4AF37] text-[#0A0B0E]'
                      : 'ctrl-hover border border-[rgba(255,255,255,0.14)] bg-[#121419] text-[#F4F1EC]',
                  ].join(' ')}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="link-arrow h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              ))}
            </div>
          )}

          {/* Extra photos inside drawer if present */}
          {exhibit.gallery && exhibit.gallery.length > 0 && (
            <div className="grid grid-cols-2 gap-2 border-t border-[rgba(255,255,255,0.08)] pt-3.5">
              {exhibit.gallery.map((photo) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => onOpenLightbox(photo.src, photo.caption)}
                  className="ctrl-press relative h-24 overflow-hidden rounded-[6px] border border-[rgba(255,255,255,0.08)] bg-[#181B22]"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="eager"
                    className="h-full w-full object-cover object-top"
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
