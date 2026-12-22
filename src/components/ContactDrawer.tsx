import { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { IDENTITY, SOCIAL_LINKS } from '../data/museumData';
import { SocialMedallion } from './SocialMedallions';

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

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
            <p className="text-[10px] text-[#22C55E]/70">{IDENTITY.location}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ctrl-press rounded-[2px] border border-[rgba(74,222,128,0.3)] px-2 py-0.5 text-[10px] text-[#4ADE80]"
          >
            [ CLOSE // ESC ]
          </button>
        </div>

        <div className="sheet-scroll p-4 font-mono">
          <ul className="space-y-1.5">
            {SOCIAL_LINKS.map((social) => {
              const isEmail = social.kind === 'email';
              return (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target={isEmail ? undefined : '_blank'}
                    rel={isEmail ? undefined : 'noreferrer'}
                    className="ctrl-press flex items-center justify-between rounded-[2px] border border-[rgba(74,222,128,0.18)] px-3 py-2 hover:bg-[rgba(74,222,128,0.08)]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <SocialMedallion kind={social.kind} />
                      <span className="min-w-0">
                        <span className="block text-xs text-[#4ADE80]">
                          {social.label}
                        </span>
                        <span className="block truncate text-[10px] text-[#22C55E]/75">
                          {social.handle}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]" strokeWidth={1.6} />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}
