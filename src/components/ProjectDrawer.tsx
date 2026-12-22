import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { EntryItem, ProjectItem } from '../data/museumData';
import { ArchivalImage, ArrowLink } from './MotionPrimitives';
import { WireframeObject } from './WireframeObject';

export type SelectedRecord =
  | { kind: 'project'; data: ProjectItem }
  | { kind: 'entry'; data: EntryItem };

interface ProjectDrawerProps {
  selected: SelectedRecord | null;
  isDark: boolean;
  onClose: () => void;
  onOpenLightbox: (src: string, caption?: string) => void;
}

export function ProjectDrawer({
  selected,
  isDark,
  onClose,
  onOpenLightbox,
}: ProjectDrawerProps) {
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, onClose]);

  const data = selected?.data;
  const wireframeSrc = selected?.kind === 'project' ? selected.data.wireframeSrc : undefined;
  const gallery = selected?.kind === 'entry' ? selected.data.gallery : undefined;

  return (
    <AnimatePresence>
      {selected && data && (
        <>
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[3px]"
          />

          <motion.aside
            key="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label={data.title}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
            }}
            exit={{
              opacity: 0,
              y: 16,
              scale: 0.98,
              transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
            }}
            className="safe-bottom fixed bottom-0 left-0 right-0 z-[60] flex max-h-[86dvh] flex-col rounded-t-2xl bg-[var(--surface)] shadow-2xl md:bottom-auto md:left-auto md:right-6 md:top-6 md:max-h-[calc(100dvh-3rem)] md:w-[440px] md:rounded-xl"
          >
            {/* Mobile grab indicator */}
            <div className="flex justify-center pb-1 pt-2.5 md:hidden">
              <div className="h-1 w-9 rounded-full bg-[var(--text-secondary)]/30" />
            </div>

            <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-3 md:pt-6">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {data.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {data.role}
                  {data.period ? ` · ${data.period}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="press-97 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="sheet-scroll flex-1 space-y-5 px-6 pb-6">
              {/* Selective lightweight 3D wireframe hologram inside flagship project drawers */}
              {wireframeSrc && (
                <div className="relative h-52 w-full overflow-hidden rounded-lg bg-[#0A0A0B]">
                  <WireframeObject
                    src={wireframeSrc}
                    nodeColor="#D4AF37"
                    lineColor={isDark ? '#F4F1EC' : '#F4F1EC'}
                    scan={0.85}
                    scanSpeed={1.15}
                    glow={0.65}
                    hiddenLines={0.24}
                    topology={0.14}
                    autoRotate
                    autoRotateSpeed={1.35}
                    className="h-full w-full"
                  />
                  <span className="pointer-events-none absolute bottom-2.5 right-3 font-mono text-[10px] text-[#9C9A95]">
                    drag to rotate
                  </span>
                </div>
              )}

              <p className="text-[15px] leading-relaxed text-[var(--text-primary)]">
                {data.description}
              </p>

              {selected.kind === 'entry' && selected.data.bullets && selected.data.bullets.length > 0 && (
                <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {selected.data.bullets.map((bullet, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Show flat archival photo only when not represented by wireframe hologram */}
              {data.image && !wireframeSrc && (
                <ArchivalImage
                  src={data.image}
                  alt={data.imageCaption ?? data.title}
                  caption={data.imageCaption}
                  onClick={() => onOpenLightbox(data.image!, data.imageCaption ?? data.title)}
                />
              )}

              {gallery?.map((item) => (
                <ArchivalImage
                  key={item.src}
                  src={item.src}
                  alt={item.alt}
                  caption={item.caption}
                  onClick={() => onOpenLightbox(item.src, item.caption)}
                />
              ))}

              {data.link && (
                <div className="pt-1">
                  <ArrowLink
                    href={data.link.url}
                    label={data.link.label}
                    className="rounded-md bg-[var(--surface-subtle)] px-4 py-2.5 text-xs font-medium"
                  />
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
