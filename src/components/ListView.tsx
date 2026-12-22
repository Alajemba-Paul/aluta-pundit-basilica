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
  code: string;
}[] = [
  { id: 'projects', title: 'Projects', code: '01' },
  { id: 'leadership', title: 'Leadership', code: '02' },
  { id: 'media', title: 'Media & Writing', code: '03' },
  { id: 'achievements', title: 'Achievements', code: '04' },
];

export function ListView({ onSelectExhibit, onToast }: ListViewProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);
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
    <main className="sheet-scroll h-full w-full bg-[#090908] px-4 pb-16 pt-20 text-[#F4EFE6] sm:px-6">
      <div className="mx-auto max-w-2xl space-y-10">
        {/* Header Dossier Block */}
        <section id="dossier-home" className="border-b border-[rgba(244,239,230,0.12)] pb-8">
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
        </section>

        {/* Exhibit Sections */}
        {SECTIONS.map((section) => {
          const items = EXHIBITS.filter((e) => e.wing === section.id);
          return (
            <section
              key={section.id}
              id={`dossier-${section.id}`}
              className="scroll-mt-20 space-y-4"
            >
              <div className="flex items-baseline gap-2 border-b border-[rgba(244,239,230,0.1)] pb-2">
                <span className="font-mono text-[11px] text-[#4ADE80]/80">
                  {section.code}
                </span>
                <h2 className="font-display text-sm font-semibold tracking-[0.08em] text-[#F4EFE6]">
                  {section.title}
                </h2>
              </div>

              <div className="space-y-3">
                {items.map((item) => (
                  <article
                    key={item.id}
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
                        className="ctrl-press shrink-0 rounded-[2px] border border-[rgba(74,222,128,0.3)] px-2 py-1 font-mono text-[10px] text-[#4ADE80]"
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
                  </article>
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
            </section>
          );
        })}

        {/* Guestbook */}
        <section id="dossier-guestbook" className="scroll-mt-20 space-y-4">
          <div className="flex items-baseline gap-2 border-b border-[rgba(244,239,230,0.1)] pb-2">
            <span className="font-mono text-[11px] text-[#4ADE80]/80">05</span>
            <h2 className="font-display text-sm font-semibold tracking-[0.08em] text-[#F4EFE6]">
              I Was Here
            </h2>
          </div>
          <GuestbookSheet variant="list" onToast={onToast} />
        </section>

        {/* Contact */}
        <section id="dossier-contact" className="scroll-mt-20 space-y-4">
          <div className="flex items-baseline gap-2 border-b border-[rgba(244,239,230,0.1)] pb-2">
            <span className="font-mono text-[11px] text-[#4ADE80]/80">06</span>
            <h2 className="font-display text-sm font-semibold tracking-[0.08em] text-[#F4EFE6]">
              Contact
            </h2>
          </div>

          <div className="space-y-3 rounded-[4px] border border-[rgba(244,239,230,0.1)] bg-[#11100E] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(244,239,230,0.08)] pb-3">
              <a
                href={`mailto:${IDENTITY.email}`}
                className="font-mono text-xs text-[#F4EFE6]"
              >
                {IDENTITY.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="ctrl-press inline-flex items-center gap-1.5 rounded-[2px] border border-[rgba(74,222,128,0.3)] px-2.5 py-1 font-mono text-[11px] text-[#4ADE80]"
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
                      'absolute h-3.5 w-3.5 transition-[transform,opacity,filter] duration-150',
                      copied ? 'scale-100 opacity-100 blur-0' : 'scale-75 opacity-0 blur-[2px]',
                    ].join(' ')}
                    strokeWidth={2}
                  />
                </span>
                <span>{copied ? 'COPIED' : 'COPY'}</span>
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ctrl-press flex items-center justify-between rounded-[2px] border border-[rgba(244,239,230,0.08)] px-3 py-2 hover:border-[rgba(74,222,128,0.35)]"
                >
                  <span className="flex items-center gap-2.5">
                    <SocialMedallion kind={social.kind} />
                    <span>
                      <span className="block text-xs font-medium text-[#F4EFE6]">
                        {social.label}
                      </span>
                      <span className="block font-mono text-[10px] text-[#A89F91]">
                        {social.handle}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#4ADE80]/80" strokeWidth={1.6} />
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
