import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-end justify-center p-3 md:items-center md:justify-end md:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Contact"
    >
      <button
        type="button"
        aria-label="Close contact"
        onClick={onClose}
        className="absolute inset-0 bg-black/82"
      />

      <aside className="crt-terminal relative z-10 flex max-h-[82dvh] w-full max-w-md flex-col overflow-hidden md:w-[390px]">
        <div className="flex items-center justify-between border-b border-[rgba(74,222,128,0.26)] bg-[#070C07] px-3.5 py-2.5 font-mono">
          <div>
            <p className="text-[10px] text-[#22C55E]/80">// DIRECT CHANNELS</p>
            <h2 className="text-sm font-semibold text-[#4ADE80]">Contact</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ctrl-press rounded-[2px] border border-[rgba(74,222,128,0.3)] px-2 py-0.5 text-[10px] text-[#4ADE80]"
          >
            [ CLOSE // ESC ]
          </button>
        </div>

        <div className="sheet-scroll space-y-3 p-4 font-mono">
          <div className="flex items-center justify-between gap-2 rounded-[2px] border border-[rgba(74,222,128,0.25)] bg-[#080E08] px-3 py-2">
            <a
              href={`mailto:${IDENTITY.email}`}
              className="min-w-0 truncate text-xs text-[#86EFAC]"
            >
              {IDENTITY.email}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="ctrl-press inline-flex shrink-0 items-center gap-1 rounded-[2px] border border-[rgba(74,222,128,0.35)] px-2 py-1 text-[10px] text-[#4ADE80]"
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

          <ul className="space-y-1.5">
            {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((social) => (
              <li key={social.id}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ctrl-press flex items-center justify-between rounded-[2px] border border-[rgba(74,222,128,0.18)] px-3 py-2 hover:bg-[rgba(74,222,128,0.08)]"
                >
                  <span className="flex items-center gap-2.5">
                    <SocialMedallion kind={social.kind} />
                    <span>
                      <span className="block text-xs text-[#4ADE80]">
                        {social.label}
                      </span>
                      <span className="block text-[10px] text-[#22C55E]/75">
                        {social.handle}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#4ADE80]" strokeWidth={1.6} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
