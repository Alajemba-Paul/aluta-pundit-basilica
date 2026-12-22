import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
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
}[] = [
  { id: 'projects', title: 'Projects' },
  { id: 'leadership', title: 'Leadership' },
  { id: 'media', title: 'Media & Writing' },
  { id: 'achievements', title: 'Achievements' },
];

export function ListView({ onSelectExhibit, onToast }: ListViewProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [portraitColor, setPortraitColor] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopied(true);
      onToast('Email copied.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast(IDENTITY.email);
    }
  };

  return (
    <main className="sheet-scroll h-full w-full bg-[#0A0B0E] px-4 pb-28 pt-20 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-12">
        {/* Identity Header */}
        <section id="list-home" className="scroll-mt-24 pt-2">
          <div className="flex items-start gap-4">
            <button
              type="button"
              onClick={() => setPortraitColor((c) => !c)}
              aria-label="Toggle portrait color"
              className="group relative h-24 w-20 shrink-0 overflow-hidden rounded-[6px] border border-[rgba(255,255,255,0.1)] bg-[#121419]"
            >
              {!portraitFailed ? (
                <img
                  src={IDENTITY.portrait}
                  alt={IDENTITY.displayName}
                  loading="eager"
                  onError={() => setPortraitFailed(true)}
                  className={[
                    'h-full w-full object-cover object-top transition-[filter,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    portraitColor
                      ? 'scale-[1.02] grayscale-0 contrast-100'
                      : 'grayscale contrast-[1.06] group-hover:scale-[1.02] group-hover:grayscale-0 group-hover:contrast-100',
                  ].join(' ')}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display text-lg text-[#F4F1EC]">
                  {IDENTITY.monogram}
                </span>
              )}
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-xl font-semibold leading-tight tracking-[0.04em] text-[#F4F1EC] sm:text-2xl">
                {IDENTITY.fullName}
              </h1>
              <p className="mt-1 text-xs text-[#9C9A95]">
                {IDENTITY.brand} · {IDENTITY.location}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F4F1EC]">
                {IDENTITY.statusLine}
              </p>
              <p className="mt-2 text-xs text-[#9C9A95]">
                {IDENTITY.proofChips.join(' · ')}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="#list-projects"
              className="ctrl-press cta-gold-hover inline-flex items-center rounded-[6px] bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0A0B0E]"
            >
              See the work
            </a>
            <p className="font-quote text-sm italic text-[#9C9A95]">
              “{IDENTITY.epigraphs[0]}”
            </p>
          </div>
        </section>

        {/* Exhibit Sections */}
        {SECTIONS.map((section) => {
          const items = EXHIBITS.filter((e) => e.wing === section.id);
          return (
            <section
              key={section.id}
              id={`list-${section.id}`}
              className="scroll-mt-24 space-y-4"
            >
              <h2 className="font-display text-sm font-semibold tracking-[0.08em] text-[#F4F1EC]">
                {section.title}
              </h2>

              <div className="space-y-3">
                {items.map((item) => (
                  <article key={item.id} className="pin-card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-semibold text-[#F4F1EC]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#9C9A95]">
                          {item.role}
                          {item.period ? ` · ${item.period}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectExhibit(item)}
                        className="ctrl-press ctrl-hover link-arrow-group inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-[rgba(255,255,255,0.1)] px-2.5 py-1 text-[11px] text-[#F4F1EC]"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="link-arrow h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                    </div>

                    <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#D7D2CA]">
                      {item.details.map((line, idx) => (
                        <li key={idx}>{line}</li>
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
                            className="link-arrow-group inline-flex items-center gap-1 text-xs font-medium text-[#F4F1EC] underline decoration-[rgba(212,175,55,0.55)] underline-offset-4"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="link-arrow h-3.5 w-3.5" strokeWidth={1.6} />
                          </a>
                        ))}
                      </div>
                    )}

                    {item.subRecords && item.subRecords.length > 0 && (
                      <div className="mt-4 space-y-3 border-t border-[rgba(255,255,255,0.06)] pt-3">
                        {item.subRecords.map((sub) => (
                          <div key={sub.title}>
                            <p className="text-xs font-semibold text-[#F4F1EC]">
                              {sub.title}
                              <span className="font-normal text-[#9C9A95]">
                                {' '}
                                — {sub.role}
                                {sub.period ? ` (${sub.period})` : ''}
                              </span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#D7D2CA]">
                              {sub.details[0]}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>

              {section.id === 'projects' && (
                <div className="pin-card mt-4 p-4">
                  <h3 className="font-display text-xs font-semibold tracking-[0.06em] text-[#F4F1EC]">
                    Tech Stack
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    {TECH_STACK.map((cat) => (
                      <div key={cat.title}>
                        <p className="text-[11px] font-medium text-[#9C9A95]">
                          {cat.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#F4F1EC]">
                          {cat.items.join(', ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}

        {/* Guestbook */}
        <section id="list-guestbook" className="scroll-mt-24 space-y-4">
          <h2 className="font-display text-sm font-semibold tracking-[0.08em] text-[#F4F1EC]">
            Guestbook
          </h2>
          <GuestbookSheet variant="list" onToast={onToast} />
        </section>

        {/* Contact */}
        <section id="list-contact" className="scroll-mt-24 space-y-4">
          <h2 className="font-display text-sm font-semibold tracking-[0.08em] text-[#F4F1EC]">
            Contact
          </h2>
          <div className="pin-card space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(255,255,255,0.08)] pb-3">
              <a
                href={`mailto:${IDENTITY.email}`}
                className="text-sm font-medium text-[#F4F1EC]"
              >
                {IDENTITY.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="ctrl-press ctrl-hover inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(255,255,255,0.12)] px-3 py-1.5 text-xs text-[#F4F1EC]"
              >
                <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                  <Copy
                    className={[
                      'absolute h-3.5 w-3.5 transition-[transform,opacity,filter] duration-150',
                      copied ? 'scale-75 opacity-0 blur-[2px]' : 'scale-100 opacity-100 blur-0',
                    ].join(' ')}
                    strokeWidth={1.75}
                  />
                  <Check
                    className={[
                      'absolute h-3.5 w-3.5 text-[#D4AF37] transition-[transform,opacity,filter] duration-150',
                      copied ? 'scale-100 opacity-100 blur-0' : 'scale-75 opacity-0 blur-[2px]',
                    ].join(' ')}
                    strokeWidth={2}
                  />
                </span>
                <span>{copied ? 'Copied' : 'Copy email'}</span>
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ctrl-press ctrl-hover link-arrow-group flex items-center justify-between rounded-[8px] border border-[rgba(255,255,255,0.06)] px-3 py-2"
                >
                  <span className="flex items-center gap-2.5">
                    <SocialMedallion kind={social.kind} />
                    <span>
                      <span className="block text-xs font-medium text-[#F4F1EC]">
                        {social.label}
                      </span>
                      <span className="block text-[11px] text-[#9C9A95]">
                        {social.handle}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="link-arrow h-3.5 w-3.5 text-[#9C9A95]" strokeWidth={1.6} />
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
