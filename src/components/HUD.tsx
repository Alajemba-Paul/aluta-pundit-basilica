import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Compass,
  Copy,
  Cpu,
  ExternalLink,
  Feather,
  Landmark,
  Mail,
  Mic2,
} from 'lucide-react';
import { IDENTITY, SOCIAL_LINKS, WINGS, type WingId } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';
import { SocialMedallion } from './SocialMedallions';

const WING_ICONS: Record<WingId, typeof Compass> = {
  home: Compass,
  projects: Cpu,
  leadership: Landmark,
  media: Mic2,
  achievements: Award,
  guestbook: Feather,
  contact: Mail,
};

export function HUD() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const setGuestbookOpen = useMuseumStore((s) => s.setGuestbookOpen);
  const showToast = useMuseumStore((s) => s.showToast);
  const openLightbox = useMuseumStore((s) => s.openLightbox);

  const [portraitFailed, setPortraitFailed] = useState(false);
  const currentWing = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      showToast('Email copied');
    } catch {
      showToast(IDENTITY.email);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
      {/* Top Bar — minimal, solid stone, single branding */}
      <header className="safe-top pointer-events-auto flex items-center justify-between px-3 sm:px-5">
        <button
          type="button"
          onClick={() => setActiveWing('home')}
          className="ctrl-press ctrl-hover museum-panel flex items-center gap-2 px-3 py-1.5 text-[#F4F1EC]"
        >
          <span className="font-display text-xs font-semibold tracking-[0.14em]">
            {IDENTITY.brand}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveWing('contact')}
          className="ctrl-press ctrl-hover museum-panel inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F4F1EC]"
        >
          <Mail className="h-4 w-4" strokeWidth={1.75} />
          <span>Contact</span>
        </button>
      </header>

      {/* Wing Overlays */}
      <main className="relative flex flex-1 flex-col justify-end px-3 pb-2.5 sm:px-5 sm:pb-3">
        {/* HOME — Tight bottom-anchored solid stone plaque leaving upper two-thirds clear for the 6 north plinths */}
        {activeWing === 'home' && (
          <section className="museum-panel pointer-events-auto mx-auto w-full max-w-2xl p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => openLightbox(IDENTITY.portrait, IDENTITY.displayName)}
                className="ctrl-press h-12 w-12 shrink-0 overflow-hidden rounded-[10px] border border-[rgba(244,241,236,0.16)] bg-[#0A0B0E] sm:h-14 sm:w-14"
              >
                {!portraitFailed ? (
                  <img
                    src={IDENTITY.portrait}
                    alt={IDENTITY.displayName}
                    loading="eager"
                    onError={() => setPortraitFailed(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center font-display text-sm font-semibold text-[#F4F1EC]">
                    {IDENTITY.monogram}
                  </span>
                )}
              </button>

              <div className="min-w-0 flex-1">
                <h1 className="font-display text-lg font-semibold leading-tight tracking-[0.04em] text-[#F4F1EC] sm:text-2xl">
                  {IDENTITY.fullName}
                </h1>
                <p className="mt-1 text-[13px] leading-snug text-[#F4F1EC] sm:text-sm">
                  {IDENTITY.statusLine}
                </p>
              </div>
            </div>

            {/* Proof chips from real data only — neutral stone, NO gold */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-[#A49B8E]">
              {IDENTITY.proofChips.map((chip, idx) => (
                <span key={chip} className="inline-flex items-center gap-1.5">
                  <span className="rounded-[6px] border border-[rgba(244,241,236,0.12)] bg-[#1B1815] px-2 py-0.5 text-[#F4F1EC]">
                    {chip}
                  </span>
                  {idx < IDENTITY.proofChips.length - 1 && (
                    <span aria-hidden="true" className="text-[#A49B8E]">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
              {/* Single primary action allowed in Gold #D4AF37 */}
              <button
                type="button"
                onClick={() => setActiveWing('projects')}
                className="ctrl-press btn-primary-hover inline-flex items-center gap-2 rounded-[10px] bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0A0B0E] sm:text-sm"
              >
                <span>See the work</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </button>

              <p className="font-quote text-xs italic text-[#A49B8E] sm:text-[13px]">
                “{IDENTITY.epigraphs[0]}”
              </p>
            </div>
          </section>
        )}

        {/* Active Room Label for Projects / Leadership / Media / Achievements */}
        {activeWing !== 'home' && activeWing !== 'guestbook' && activeWing !== 'contact' && (
          <div className="museum-panel pointer-events-auto mx-auto px-4 py-2 text-center">
            <p className="font-display text-xs font-semibold tracking-[0.08em] text-[#F4F1EC]">
              {currentWing.roomTitle} — {currentWing.label}
            </p>
            <p className="mt-0.5 text-[11px] text-[#A49B8E]">
              Tap any pedestal to open
            </p>
          </div>
        )}

        {/* Guestbook Alcove */}
        {activeWing === 'guestbook' && (
          <div className="museum-panel pointer-events-auto mx-auto w-full max-w-sm p-4 text-center">
            <p className="font-display text-sm font-semibold text-[#F4F1EC]">
              South-East Alcove — Guestbook
            </p>
            <p className="mt-1 text-xs text-[#A49B8E]">
              One signature per IP via Cloudflare D1.
            </p>
            <button
              type="button"
              onClick={() => setGuestbookOpen(true)}
              className="ctrl-press btn-primary-hover mt-3 inline-flex items-center gap-2 rounded-[10px] bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0A0B0E]"
            >
              <Feather className="h-4 w-4" strokeWidth={1.75} />
              <span>Sign the wall</span>
            </button>
          </div>
        )}

        {/* Contact Exit Altar */}
        {activeWing === 'contact' && (
          <div className="museum-panel pointer-events-auto mx-auto w-full max-w-md p-4">
            <h2 className="font-display text-base font-semibold text-[#F4F1EC]">
              Exit Altar — Contact
            </h2>

            <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-[rgba(244,241,236,0.12)] bg-[#1B1815] px-3 py-2">
              <SocialMedallion kind="email" />
              <a
                href={`mailto:${IDENTITY.email}`}
                className="min-w-0 flex-1 truncate text-xs font-medium text-[#F4F1EC] hover:underline"
              >
                {IDENTITY.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="ctrl-press ctrl-hover inline-flex items-center gap-1 rounded-[10px] border border-[rgba(244,241,236,0.16)] px-2.5 py-1 text-[11px] font-medium text-[#F4F1EC]"
              >
                <Copy className="h-4 w-4" strokeWidth={1.75} />
                <span>Copy</span>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ctrl-press ctrl-hover flex items-center gap-2 rounded-[10px] border border-[rgba(244,241,236,0.12)] bg-[#1B1815] px-2.5 py-2 text-[#F4F1EC]"
                >
                  <SocialMedallion kind={s.kind} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold">{s.label}</p>
                    <p className="truncate text-[10px] text-[#A49B8E]">{s.handle}</p>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A49B8E]" strokeWidth={1.75} />
                </a>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Dock — ONLY element using 999px radius */}
      <nav
        aria-label="Basilica wings"
        className="safe-bottom pointer-events-auto flex justify-center px-2.5"
      >
        <div className="museum-dock no-scrollbar flex max-w-full items-center gap-0.5 overflow-x-auto p-1">
          {WINGS.map((wing) => {
            const Icon = WING_ICONS[wing.id];
            const isActive = activeWing === wing.id;
            return (
              <button
                key={wing.id}
                type="button"
                onClick={() => setActiveWing(wing.id)}
                className={`ctrl-press flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium ${
                  isActive
                    ? 'border border-[#D4AF37] bg-[#1B1815] text-[#F4F1EC]'
                    : 'border border-transparent text-[#A49B8E] ctrl-hover'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span className="hidden sm:inline">{wing.label}</span>
                <span className="sm:hidden">{wing.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
