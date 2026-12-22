import { motion } from 'framer-motion';
import { Copy, ExternalLink, Feather, Maximize2 } from 'lucide-react';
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
  const setGuestbookOpen = useMuseumStore((s) => s.setGuestbookOpen);
  const guestbookEntries = useMuseumStore((s) => s.guestbookEntries);

  const wingsWithExhibits = WINGS.filter(
    (w) => w.id !== 'home' && w.id !== 'guestbook' && w.id !== 'contact',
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
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      className="sheet-scroll fixed inset-0 z-20 bg-[var(--bg)] pb-16 pt-20 text-[var(--text-primary)]"
    >
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6">
        <section className="glass-surface rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => openLightbox(IDENTITY.portrait, IDENTITY.fullName)}
              className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-imperial-gold shadow-lg transition-transform active:scale-95"
            >
              <img
                src={IDENTITY.portrait}
                alt={IDENTITY.fullName}
                className="h-full w-full object-cover"
              />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-imperial-deep dark:text-imperial-gold">
                2D Index · {IDENTITY.location}
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                {IDENTITY.fullName}
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {IDENTITY.subtitle}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 border-t border-[var(--hairline)] pt-5 sm:grid-cols-2">
            {IDENTITY.epigraphs.map((quote, idx) => (
              <blockquote
                key={idx}
                className="font-serif text-base italic text-[var(--text-primary)]/90"
              >
                “{quote}”
              </blockquote>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {IDENTITY.secondaryPortraits.map((p) => (
              <button
                key={p.src}
                type="button"
                onClick={() => openLightbox(p.src, p.caption)}
                className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-[var(--hairline)] text-left"
              >
                <img
                  src={p.src}
                  alt={p.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out-strong group-hover:scale-[1.03]"
                />
                <span className="absolute right-2 top-2 rounded-full bg-black/65 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {wingsWithExhibits.map((wing) => {
          const items = EXHIBITS.filter((e) => e.wing === wing.id);
          return (
            <section key={wing.id} className="space-y-4">
              <div className="border-b border-[var(--hairline)] pb-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-imperial-deep dark:text-imperial-gold">
                  {wing.compass} Wing
                </p>
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  {wing.label}
                </h2>
                <p className="mt-1 max-w-[65ch] text-sm text-[var(--text-secondary)]">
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
                          <span className="rounded-full border border-imperial-gold/45 bg-imperial-gold/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-imperial-deep dark:text-imperial-gold">
                            {item.badge}
                          </span>
                        )}
                        {item.period && (
                          <span className="tabular-nums text-[11px] text-[var(--text-secondary)]">
                            {item.period}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      <p className="font-serif text-sm italic text-[var(--text-secondary)]">
                        {item.role}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]/90">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--hairline)] pt-3">
                      <button
                        type="button"
                        onClick={() => selectExhibit(item)}
                        className="cta-primary rounded-lg px-3 py-1.5 text-xs font-semibold transition-transform active:scale-95"
                      >
                        Inspect Exhibit
                      </button>
                      {item.links?.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hairline-border inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                        >
                          <span>{link.label}</span>
                          <ExternalLink className="h-3 w-3 text-imperial-gold" />
                        </a>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

              {wing.id === 'projects' && (
                <div className="glass-surface rounded-2xl p-5">
                  <h3 className="font-display text-base font-semibold text-imperial-deep dark:text-imperial-gold">
                    Tech Stack Mosaic
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    {TECH_STACK.map((cat) => (
                      <div key={cat.title}>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                          {cat.title}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {cat.items.map((tech) => (
                            <span
                              key={tech}
                              className="hairline-border rounded-md bg-imperial-gold/10 px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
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

              {wing.id === 'achievements' && (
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
                      <span className="font-medium text-[var(--text-primary)]">{crest.name}</span>
                      <span className="font-serif italic text-[var(--text-secondary)]">
                        · {crest.motto}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {/* Guestbook Section */}
        <section className="glass-surface rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-imperial-deep dark:text-imperial-gold">
                South-East Alcove
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
                Guestbook — Visitor Wall
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setGuestbookOpen(true)}
              className="cta-primary inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-transform active:scale-95"
            >
              <Feather className="h-3.5 w-3.5" />
              Sign the Wall
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {guestbookEntries.slice(0, 3).map((e) => (
              <div
                key={e.id}
                className="hairline-border rounded-xl bg-black/[0.02] p-3.5 dark:bg-white/[0.02]"
              >
                <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                  {e.name}
                </p>
                <p className="mt-1 font-serif text-sm italic text-[var(--text-secondary)]">
                  “{e.message || 'Visited the Basilica.'}”
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section className="glass-surface rounded-2xl p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-imperial-deep dark:text-imperial-gold">
            Exit Altar
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
            Contact
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${IDENTITY.email}`}
              className="cta-primary rounded-xl px-4 py-2 text-xs font-semibold"
            >
              {IDENTITY.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="hairline-border inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Email
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hairline-border flex items-center justify-between gap-2 rounded-xl bg-black/[0.02] px-3 py-2.5 dark:bg-white/[0.02]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{s.label}</p>
                  <p className="truncate text-[11px] text-[var(--text-secondary)]">{s.handle}</p>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-imperial-gold" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
