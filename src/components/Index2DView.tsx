import { motion } from 'framer-motion';
import { Copy, ExternalLink, Maximize2 } from 'lucide-react';
import {
  CLUB_CRESTS,
  EXHIBITS,
  IDENTITY,
  SOCIAL_LINKS,
  TECH_STACK,
  WINGS,
} from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

export function Index2DView() {
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const openLightbox = useMuseumStore((s) => s.openLightbox);
  const showToast = useMuseumStore((s) => s.showToast);

  const wingsWithExhibits = WINGS.filter(
    (w) => w.id !== 'nave' && w.id !== 'contact',
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      showToast('Email copied to clipboard');
    } catch {
      showToast(IDENTITY.email);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
      className="sheet-scroll fixed inset-0 z-20 bg-[#F5EFE2] pb-16 pt-20 text-[#1F1B16] dark:bg-[#0E1117] dark:text-[#F5EFE2]"
    >
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6">
        {/* Hero Bio Header */}
        <section className="glass-surface rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => openLightbox(IDENTITY.portrait, IDENTITY.fullName)}
              className="press-scale h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-imperial-gold shadow-lg"
            >
              <img
                src={IDENTITY.portrait}
                alt={IDENTITY.fullName}
                className="h-full w-full object-cover"
              />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-imperial-deep dark:text-imperial-bright">
                2D Archive & Index · {IDENTITY.location}
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
                {IDENTITY.fullName}
              </h1>
              <p className="mt-1 text-sm text-[#4D4232] dark:text-[#F5EFE2]/75">
                {IDENTITY.subtitle}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 border-t border-imperial-gold/20 pt-5 sm:grid-cols-2">
            {IDENTITY.epigraphs.map((quote, idx) => (
              <blockquote
                key={idx}
                className="font-serif text-base italic text-[#3B3226] dark:text-[#F5EFE2]/85"
              >
                “{quote}”
              </blockquote>
            ))}
          </div>

          {/* Personal Portrait Strip */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {IDENTITY.secondaryPortraits.map((p) => (
              <button
                key={p.src}
                type="button"
                onClick={() => openLightbox(p.src, p.caption)}
                className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-imperial-gold/30 text-left"
              >
                <img
                  src={p.src}
                  alt={p.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out-strong group-hover:scale-[1.03]"
                />
                <span className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Wing Sections */}
        {wingsWithExhibits.map((wing) => {
          const items = EXHIBITS.filter((e) => e.wing === wing.id);
          return (
            <section key={wing.id} className="space-y-4">
              <div className="border-b border-imperial-gold/30 pb-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-imperial-deep dark:text-imperial-bright">
                  {wing.compass} Wing
                </p>
                <h2 className="font-display text-2xl font-semibold">
                  {wing.architecturalTitle}
                </h2>
                <p className="mt-1 max-w-[65ch] text-sm text-[#5A4D3B] dark:text-[#F5EFE2]/70">
                  {wing.description}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="glass-surface flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {item.badge && (
                          <span className="rounded-full border border-imperial-gold/45 bg-imperial-gold/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-imperial-deep dark:text-imperial-bright">
                            {item.badge}
                          </span>
                        )}
                        {item.period && (
                          <span className="tabular-nums text-[11px] text-[#6B5D4A] dark:text-[#F5EFE2]/60">
                            {item.period}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold">
                        {item.title}
                      </h3>
                      <p className="font-serif text-sm italic text-[#635540] dark:text-[#F5EFE2]/75">
                        {item.role}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#332B20] dark:text-[#F5EFE2]/85">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-imperial-gold/15 pt-3">
                      <button
                        type="button"
                        onClick={() => selectExhibit(item)}
                        className="press-scale rounded-lg border border-imperial-gold/45 bg-imperial-gold/15 px-3 py-1.5 text-xs font-semibold text-[#2A2008] hover:bg-imperial-gold/25 dark:text-[#FFF0B8]"
                      >
                        Inspect Exhibit
                      </button>
                      {item.links?.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="press-scale inline-flex items-center gap-1 rounded-lg border border-imperial-gold/25 px-3 py-1.5 text-xs font-medium text-[#4A3B1E] hover:border-imperial-gold/55 dark:text-[#F5EFE2]/80"
                        >
                          <span>{link.label}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

              {/* Tech Stack Mosaic in Ventures */}
              {wing.id === 'ventures' && (
                <div className="glass-surface rounded-2xl p-5">
                  <h3 className="font-display text-base font-semibold text-imperial-deep dark:text-imperial-bright">
                    Tech Stack Mosaic Wall
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    {TECH_STACK.map((cat) => (
                      <div key={cat.title}>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5D4A] dark:text-[#F5EFE2]/60">
                          {cat.title}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {cat.items.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-imperial-gold/30 bg-imperial-gold/10 px-2.5 py-1 text-xs font-medium text-[#3A2E14] dark:text-[#F0D060]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Subtle Club Crest Easter Eggs in Arena */}
              {wing.id === 'arena' && (
                <div className="flex flex-wrap gap-3">
                  {CLUB_CRESTS.map((crest) => (
                    <div
                      key={crest.id}
                      className="glass-surface inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs"
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold"
                        style={{ backgroundColor: crest.primary, color: crest.secondary }}
                      >
                        {crest.monogram.slice(0, 2)}
                      </span>
                      <span className="font-medium">{crest.name}</span>
                      <span className="font-serif italic text-[#6B5D4A] dark:text-[#F5EFE2]/60">
                        · {crest.motto}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {/* Contact Footer */}
        <section className="glass-surface rounded-2xl p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-imperial-deep dark:text-imperial-bright">
            The Altar of Connection
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold">Contact & Socials</h2>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${IDENTITY.email}`}
              className="press-scale rounded-xl border border-imperial-gold bg-imperial-gold px-4 py-2 text-xs font-semibold text-[#171207]"
            >
              {IDENTITY.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="press-scale inline-flex items-center gap-1.5 rounded-xl border border-imperial-gold/40 px-3.5 py-2 text-xs font-medium"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Email
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="press-scale flex items-center justify-between gap-2 rounded-xl border border-imperial-gold/25 bg-white/40 px-3 py-2.5 dark:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold">{s.label}</p>
                  <p className="truncate text-[11px] text-[#6B5D4A] dark:text-[#F5EFE2]/60">
                    {s.handle}
                  </p>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-imperial-deep dark:text-imperial-bright" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
