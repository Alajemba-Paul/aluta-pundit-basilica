import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { IDENTITY, SOCIAL_LINKS } from '../data/museumData';
import { SocialMedallion } from './SocialMedallions';

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
  onToast: (message: string) => void;
}

export function ContactDrawer({ open, onClose, onToast }: ContactDrawerProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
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
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:justify-end md:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Contact"
    >
      <button
        type="button"
        aria-label="Close contact"
        onClick={onClose}
        className="absolute inset-0 bg-[#0A0B0E]/65"
      />

      <aside className="pin-card drawer-enter relative z-10 flex max-h-[82dvh] w-full max-w-md flex-col overflow-hidden md:w-[390px]">
        <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] px-5 py-3.5">
          <div>
            <h2 className="font-display text-base font-semibold tracking-[0.04em] text-[#F4F1EC]">
              Contact
            </h2>
            <p className="text-[11px] text-[#9C9A95]">{IDENTITY.location}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact"
            className="ctrl-press ctrl-hover flex h-8 w-8 items-center justify-center rounded-[8px] border border-[rgba(255,255,255,0.12)] text-[#F4F1EC]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="sheet-scroll space-y-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[rgba(255,255,255,0.08)] bg-[#0A0B0E] px-3 py-2.5">
            <a
              href={`mailto:${IDENTITY.email}`}
              className="min-w-0 truncate text-xs font-medium text-[#F4F1EC]"
            >
              {IDENTITY.email}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="ctrl-press ctrl-hover inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-[rgba(255,255,255,0.12)] px-2.5 py-1 text-[11px] font-medium text-[#F4F1EC]"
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
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <ul className="space-y-2">
            {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((social) => (
              <li key={social.id}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ctrl-press ctrl-hover link-arrow-group flex items-center justify-between rounded-[8px] border border-[rgba(255,255,255,0.08)] px-3 py-2.5"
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
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
