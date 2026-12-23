import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  EXHIBITS,
  IDENTITY,
  SOCIAL_LINKS,
  TECH_STACK,
  type Exhibit,
} from '../data/museumData';
import { GuestbookSheet } from './GuestbookSheet';
import { SocialMedallion } from './SocialMedallions';

interface ListViewProps {
  onSelectExhibit: (exhibit: Exhibit) => void;
  onToast: (message: string) => void;
}

const SECTIONS: {
  id: 'projects' | 'leadership' | 'media' | 'achievements';
  title: string;
  code: string;
}[] = [
  { id: 'projects', title: 'Projects', code: '01' },
  { id: 'leadership', title: 'Leadership', code: '02' },
  { id: 'media', title: 'Media & Writing', code: '03' },
  { id: 'achievements', title: 'Achievements', code: '04' },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface DossierSectionProps {
  id: string;
  code: string;
  title: string;
  children: ReactNode;
}

/**
 * Lightweight archival progressive reveal: when a section enters view,
 * a subtle phosphor-green scan rule and two faint cursor tags sweep past
 * the header in ~650ms before fading out. Skipped under reduced motion.
 */
function DossierSection({ id, code, title, children }: DossierSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.12 });
  const prefersReduced = useReducedMotion() ?? false;
  const [showSweep, setShowSweep] = useState(false);

  useEffect(() => {
    if (!inView || prefersReduced) return;
    setShowSweep(true);
    const timer = window.setTimeout(() => setShowSweep(false), 780);
    return () => window.clearTimeout(timer);
  }, [inView, prefersReduced]);

  const revealed = prefersReduced || inView;

  return (
    <section
      ref={ref}
      id={id}
      className="scroll-mt-20 space-y-4"
    >
      <div className="relative flex items-baseline gap-2 overflow-hidden border-b border-[rgba(244,239,230,0.1)] pb-2">
        <span className="font-mono text-[11px] text-[#4ADE80]/80">{code}</span>
        <h2 className="font-display text-sm font-semibold tracking-[0.08em] text-[#F4EFE6]">
          {title}
        </h2>

        {showSweep && (
          <>
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0.7 }}
              animate={{ scaleX: 1, opacity: [0.7, 0.9, 0] }}
              transition={{ duration: 0.65, ease: EASE_OUT }}
              style={{ transformOrigin: 'left center' }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#4ADE80]"
            />
            <motion.span
              aria-hidden="true"
              initial={{ left: '0%', opacity: 0 }}
              animate={{ left: '82%', opacity: [0, 0.85, 0] }}
              transition={{ duration: 0.68, ease: EASE_OUT }}
              className="pointer-events-none absolute bottom-1.5 flex items-center gap-1.5 font-mono text-[9px] text-[#4ADE80]/85"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
              <span>index-agent</span>
            </motion.span>
          </>
        )}
      </div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
        animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
        transition={{ duration: prefersReduced ? 0 : 0.22, ease: EASE_OUT }}
        className="space-y-3"
      >
        {children}
      </motion.div>
    </section>
  );
}

export function ListView({ onSelectExhibit, onToast }: ListViewProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const prefersReduced = useReducedMotion() ?? false;
  const [headerSwept, setHeaderSwept] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    setHeaderSwept(true);
    const timer = window.setTimeout(() => setHeaderSwept(false), 820);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <main className="sheet-scroll h-full w-full bg-[#090908] px-4 pb-16 pt-20 text-[#F4EFE6] sm:px-6">
      <div className="mx-auto max-w-2xl space-y-10">
        {/* Header Dossier Block */}
        <motion.section
          id="dossier-home"
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.24, ease: EASE_OUT }}
          className="relative overflow-hidden border-b border-[rgba(244,239,230,0.12)] pb-8"
        >
          {headerSwept && (
            <motion.span
              aria-hidden="true"
              initial={{ left: '0%', opacity: 0 }}
              animate={{ left: '80%', opacity: [0, 0.75, 0] }}
              transition={{ duration: 0.72, ease: EASE_OUT }}
              className="pointer-events-none absolute top-0 flex items-center gap-1.5 font-mono text-[9px] text-[#4ADE80]/80"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
              <span>dossier-sync</span>
            </motion.span>
          )}
          <div className="flex items-start gap-4">
            <div className="paper-polaroid h-24 w-20 shrink-0 p-1 pb-2">
              {!portraitFailed ? (
                <img
                  src={IDENTITY.portrait}
                  alt={IDENTITY.displayName}
                  loading="eager"
                  onError={() => setPortraitFailed(true)}
                  className="h-full w-full object-cover object-top grayscale contrast-[1.06]"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-[#1D1A16] font-display text-lg text-[#F4EFE6]">
                  {IDENTITY.monogram}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] tracking-[0.12em] text-[#4ADE80]/80">
                // PLAIN TEXT DOSSIER
              </p>
              <h1 className="mt-1 font-display text-xl font-semibold leading-tight tracking-[0.04em] text-[#F4EFE6] sm:text-2xl">
                {IDENTITY.fullName}
              </h1>
              <p className="mt-1 font-mono text-[11px] text-[#A89F91]">
                {IDENTITY.brand} · {IDENTITY.location}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#E6DFD3]">
                {IDENTITY.subtitle}
              </p>
              <p className="mt-2 font-mono text-[11px] text-[#A89F91]">
                {IDENTITY.proofChips.join(' · ')}
              </p>
            </div>
          </div>

          <p className="mt-4 font-quote text-base italic text-[#C5BAA8]">
            “{IDENTITY.epigraphs[0]}”
          </p>
        </motion.section>

        {/* Exhibit Sections */}
        {SECTIONS.map((section) => {
          const items = EXHIBITS.filter((e) => e.wing === section.id);
          return (
            <DossierSection
              key={section.id}
              id={`dossier-${section.id}`}
              code={section.code}
              title={section.title}
            >
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: prefersReduced ? 0 : 0.2,
                      delay: prefersReduced ? 0 : Math.min(idx * 0.035, 0.18),
                      ease: EASE_OUT,
                    }}
                    className="rounded-[4px] border border-[rgba(244,239,230,0.1)] bg-[#11100E] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[9.5px] text-[#4ADE80]/75">
                          {item.stamp}
                        </p>
                        <h3 className="mt-0.5 font-display text-sm font-semibold text-[#F4EFE6]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#A89F91]">
                          {item.role}
                          {item.period ? ` · ${item.period}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectExhibit(item)}
                        className="ctrl-press shrink-0 rounded-[2px] border border-[rgba(74,222,128,0.3)] px-2.5 py-1 font-mono text-[10px] text-[#4ADE80]"
                      >
                        [ OPEN ]
                      </button>
                    </div>

                    <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#E2DACB]">
                      {item.details.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>

                    {item.links && item.links.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-3">
                        {item.links.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-[#4ADE80] underline decoration-[rgba(74,222,128,0.4)] underline-offset-4"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </a>
                        ))}
                      </div>
                    )}
                  </motion.article>
                ))}
              </div>

              {section.id === 'projects' && (
                <div className="rounded-[4px] border border-[rgba(244,239,230,0.1)] bg-[#11100E] p-4">
                  <p className="font-mono text-[10px] text-[#4ADE80]/80">
                    // TECH STACK
                  </p>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                    {TECH_STACK.map((cat) => (
                      <div key={cat.title}>
                        <p className="font-mono text-[10.5px] text-[#A89F91]">
                          {cat.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#F4EFE6]">
                          {cat.items.join(', ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </DossierSection>
          );
        })}

        {/* Guestbook */}
        <DossierSection id="dossier-guestbook" code="05" title="I Was Here">
          <GuestbookSheet variant="list" onToast={onToast} />
        </DossierSection>

        {/* Contact */}
        <DossierSection id="dossier-contact" code="06" title="Contact">
          <div className="rounded-[4px] border border-[rgba(244,239,230,0.1)] bg-[#11100E] p-4">
            <div className="grid gap-2 sm:grid-cols-2">
              {SOCIAL_LINKS.map((social) => {
                const isEmail = social.kind === 'email';
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target={isEmail ? undefined : '_blank'}
                    rel={isEmail ? undefined : 'noreferrer'}
                    className="ctrl-press flex items-center justify-between rounded-[2px] border border-[rgba(244,239,230,0.08)] px-3 py-2 hover:border-[rgba(74,222,128,0.35)]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <SocialMedallion kind={social.kind} />
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-[#F4EFE6]">
                          {social.label}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-[#A89F91]">
                          {social.handle}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]/80" strokeWidth={1.6} />
                  </a>
                );
              })}
            </div>
          </div>
        </DossierSection>
      </div>
    </main>
  );
}
