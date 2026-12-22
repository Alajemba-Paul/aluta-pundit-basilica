import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';

function EagerPhoto({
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
    <figure className="overflow-hidden rounded-[10px] border border-[rgba(244,241,236,0.12)] bg-[#0A0B0E]">
      <button
        type="button"
        onClick={onZoom}
        className="block w-full overflow-hidden text-left"
        aria-label={`Open full view of ${caption ?? alt}`}
      >
        <img
          src={src}
          alt={alt}
          loading="eager"
          onError={() => setFailed(true)}
          className="h-52 w-full object-cover object-top"
        />
      </button>
      {caption && (
        <figcaption className="px-3 py-2 text-[11px] text-[#A49B8E]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Exhibit Drawer — strict order:
 * 1. Photograph (eager, object-cover object-top)
 * 2. Title (Cinzel)
 * 3. Role
 * 4. Period
 * 5. Three concrete details (verbatim XYZ bullets)
 * 6. Primary link
 */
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

  if (!selected) return null;

  const primaryLink = selected.links?.[0];

  return (
    <>
      <div
        onClick={() => selectExhibit(null)}
        className="fixed inset-0 z-40 bg-black/55"
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={selected.title}
        className="drawer-enter museum-panel safe-bottom fixed bottom-0 left-0 right-0 z-50 flex max-h-[82dvh] flex-col rounded-b-none rounded-t-[10px] md:bottom-auto md:left-auto md:right-5 md:top-[252px] md:max-h-[calc(100dvh-280px)] md:w-[392px] md:rounded-[10px]"
      >
        <div className="flex items-center justify-end px-4 pt-3">
          <button
            type="button"
            onClick={() => selectExhibit(null)}
            aria-label="Close exhibit"
            className="ctrl-press ctrl-hover flex h-8 w-8 items-center justify-center rounded-[10px] border border-[rgba(244,241,236,0.12)] text-[#F4F1EC]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="sheet-scroll flex-1 space-y-4 px-5 pb-5 pt-1">
          {/* 1. Photograph (eager loading, object-cover object-top) */}
          {selected.image && (
            <EagerPhoto
              src={selected.image}
              alt={selected.imageCaption ?? selected.title}
              caption={selected.imageCaption}
              onZoom={() =>
                openLightbox(selected.image!, selected.imageCaption ?? selected.title)
              }
            />
          )}

          {/* 2. Title (Cinzel) */}
          <h2 className="font-display text-xl font-semibold leading-snug text-[#F4F1EC]">
            {selected.title}
          </h2>

          {/* 3. Role */}
          <p className="text-sm font-medium text-[#F4F1EC]">{selected.role}</p>

          {/* 4. Period */}
          {selected.period && (
            <p className="text-xs text-[#A49B8E] tabular-nums">{selected.period}</p>
          )}

          {/* 5. Three concrete details (verbatim XYZ bullets) */}
          <ul className="space-y-2.5 border-t border-[rgba(244,241,236,0.1)] pt-4 text-sm leading-relaxed text-[#A49B8E]">
            {selected.details.map((line, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#A49B8E]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {/* Extra gallery photos if present */}
          {selected.gallery?.map((g) => (
            <EagerPhoto
              key={g.src}
              src={g.src}
              alt={g.alt}
              caption={g.caption}
              onZoom={() => openLightbox(g.src, g.caption)}
            />
          ))}

          {/* 6. Primary link */}
          {primaryLink && (
            <a
              href={primaryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ctrl-press btn-primary-hover flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#0A0B0E]"
            >
              <span>{primaryLink.label}</span>
              <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
            </a>
          )}
        </div>
      </aside>
    </>
  );
}
