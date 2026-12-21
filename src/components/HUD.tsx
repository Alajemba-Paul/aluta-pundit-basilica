import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Copy,
  ExternalLink,
  Landmark,
  LayoutGrid,
  Mail,
  Mic2,
  Moon,
  Send,
  Sun,
  Trophy,
  Cpu,
  Box,
} from 'lucide-react';
import {
  IDENTITY,
  SOCIAL_LINKS,
  WINGS,
  type WingId,
} from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

const WING_ICONS: Record<WingId, typeof Compass> = {
  nave: Compass,
  ventures: Cpu,
  governance: Landmark,
  media: Mic2,
  arena: Trophy,
  contact: Mail,
};

export function HUD() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const hasEntered = useMuseumStore((s) => s.hasEntered);
  const theme = useMuseumStore((s) => s.theme);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const enterBasilica = useMuseumStore((s) => s.enterBasilica);
  const toggleTheme = useMuseumStore((s) => s.toggleTheme);
  const toggleViewMode = useMuseumStore((s) => s.toggleViewMode);
  const showToast = useMuseumStore((s) => s.showToast);
  const openLightbox = useMuseumStore((s) => s.openLightbox);

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [portraitFailed, setPortraitFailed] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setQuoteIdx((i) => (i + 1) % IDENTITY.epigraphs.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  const currentWing = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];
  const isDark = theme === 'candlelit-dark';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      showToast('Email copied to clipboard');
    } catch {
      showToast(IDENTITY.email);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
      {/* ── TOP HUD BAR ─────────────────────────────────────────────────────── */}
      <header className="safe-top pointer-events-auto flex items-center justify-between gap-2 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveWing('nave')}
          className="press-scale glass-surface flex items-center gap-2 rounded-full px-3.5 py-2"
        >
          <span className="h-2 w-2 rounded-full bg-imperial-gold shadow-[0_0_8px_rgba(212,175,55,0.85)]" />
          <span className="font-display text-xs font-semibold tracking-[0.2em] text-[#1F1B16] sm:text-sm dark:text-[#F5EFE2]">
            ALUTA PUNDIT
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Golden Hour light mode' : 'Switch to Candlelit Twilight dark mode'}
            title={isDark ? 'Golden Hour Mode' : 'Candlelit Twilight Mode'}
            className="press-scale glass-surface flex h-9 w-9 items-center justify-center rounded-full text-[#4A3B1E] dark:text-[#F0D060]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleViewMode}
            className="press-scale glass-surface inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#2A2218] dark:text-[#F5EFE2]"
          >
            {viewMode === '3d' ? (
              <>
                <LayoutGrid className="h-3.5 w-3.5 text-imperial-deep dark:text-imperial-bright" />
                <span className="hidden sm:inline">2D Index</span>
                <span className="sm:hidden">2D</span>
              </>
            ) : (
              <>
                <Box className="h-3.5 w-3.5 text-imperial-deep dark:text-imperial-bright" />
                <span className="hidden sm:inline">3D Basilica</span>
                <span className="sm:hidden">3D</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (viewMode === '2d') toggleViewMode();
              setActiveWing('contact');
            }}
            className="press-scale hidden h-9 items-center gap-1.5 rounded-full border border-imperial-gold/55 bg-imperial-gold/20 px-3.5 text-xs font-semibold tracking-wide text-[#2A2008] backdrop-blur-md hover:bg-imperial-gold/30 sm:inline-flex dark:text-[#FFF0B8]"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Contact</span>
          </button>
        </div>
      </header>

      {/* ── CENTER OVERLAYS (NAVE HERO / WING TITLE / CONTACT ALTAR) ─────────── */}
      {viewMode === '3d' && (
        <main className="relative flex flex-1 flex-col items-center justify-end px-4 pb-4 sm:pb-6">
          <AnimatePresence mode="wait">
            {activeWing === 'nave' && !hasEntered && (
              <motion.div
                key="nave-hero"
                initial={{ opacity: 0, transform: 'translateY(14px) scale(0.98)' }}
                animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateY(8px) scale(0.98)' }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                className="pointer-events-auto glass-surface mb-2 w-full max-w-lg rounded-2xl p-5 text-center sm:p-6"
              >
                <div className="mb-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => openLightbox(IDENTITY.portrait, IDENTITY.fullName)}
                    className="press-scale relative h-16 w-16 overflow-hidden rounded-full border-2 border-imperial-gold shadow-lg"
                  >
                    {!portraitFailed ? (
                      <img
                        src={IDENTITY.portrait}
                        alt={IDENTITY.fullName}
                        onError={() => setPortraitFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-[#1F180D] font-display text-lg font-bold text-imperial-bright">
                        {IDENTITY.monogram}
                      </span>
                    )}
                  </button>
                </div>

                <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1F1B16] sm:text-3xl dark:text-[#F5EFE2]">
                  {IDENTITY.fullName}
                </h1>
                <p className="mt-1 text-xs font-medium tracking-wide text-imperial-deep sm:text-sm dark:text-imperial-bright">
                  {IDENTITY.subtitle}
                </p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-[#6B5D4A] dark:text-[#F5EFE2]/60">
                  {IDENTITY.location}
                </p>

                <div className="mt-3.5 min-h-[3.2rem] border-t border-imperial-gold/20 pt-3">
                  <AnimatePresence mode="wait">
                    <motion.blockquote
                      key={quoteIdx}
                      initial={{ opacity: 0, filter: 'blur(2px)' }}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, filter: 'blur(2px)' }}
                      transition={{ duration: 0.4 }}
                      className="font-serif text-sm italic leading-snug text-[#3D3326] sm:text-base dark:text-[#F5EFE2]/85"
                    >
                      “{IDENTITY.epigraphs[quoteIdx]}”
                    </motion.blockquote>
                  </AnimatePresence>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={enterBasilica}
                    className="press-scale inline-flex items-center gap-2 rounded-full border border-imperial-gold bg-imperial-gold px-5 py-2.5 text-xs font-semibold tracking-wider text-[#171207] shadow-md hover:bg-imperial-bright"
                  >
                    <span>Enter the Basilica</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleViewMode}
                    className="press-scale inline-flex items-center gap-1.5 rounded-full border border-imperial-gold/40 bg-transparent px-4 py-2.5 text-xs font-medium text-[#2A2218] hover:bg-imperial-gold/10 dark:text-[#F5EFE2]"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>2D Index</span>
                  </button>
                </div>
              </motion.div>
            )}

            {activeWing !== 'contact' && (hasEntered || activeWing !== 'nave') && (
              <motion.div
                key={`wing-${activeWing}`}
                initial={{ opacity: 0, transform: 'translateY(10px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transform: 'translateY(6px)' }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className="glass-surface mb-1 max-w-md rounded-2xl px-4 py-2.5 text-center"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-imperial-deep dark:text-imperial-bright">
                  {currentWing.compass} · {currentWing.label}
                </p>
                <p className="mt-0.5 font-serif text-xs italic text-[#3F3527] sm:text-sm dark:text-[#F5EFE2]/80">
                  {currentWing.architecturalTitle} — Tap any pedestal to inspect
                </p>
              </motion.div>
            )}

            {activeWing === 'contact' && (
              <motion.div
                key="contact-altar"
                initial={{ opacity: 0, transform: 'translateY(14px) scale(0.98)' }}
                animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateY(8px) scale(0.98)' }}
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                className="pointer-events-auto glass-surface mb-2 w-full max-w-lg rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-imperial-deep dark:text-imperial-bright">
                      The Altar of Connection
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-[#1F1B16] dark:text-[#F5EFE2]">
                      Connect with Paul
                    </h2>
                  </div>
                  <img
                    src="/media/paul-executive.jpg"
                    alt="Paul Uzochukwu Alajemba"
                    onClick={() => openLightbox('/media/paul-executive.jpg', 'Paul Uzochukwu Alajemba — Executive Portrait')}
                    className="h-12 w-12 shrink-0 cursor-pointer rounded-full border border-imperial-gold/60 object-cover"
                  />
                </div>

                {/* Direct email bar with copy button */}
                <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-imperial-gold/30 bg-imperial-gold/10 px-3 py-2">
                  <Mail className="h-4 w-4 shrink-0 text-imperial-deep dark:text-imperial-bright" />
                  <a
                    href={`mailto:${IDENTITY.email}`}
                    className="min-w-0 flex-1 truncate text-xs font-medium text-[#2A2218] hover:underline sm:text-sm dark:text-[#F5EFE2]"
                  >
                    {IDENTITY.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="press-scale inline-flex shrink-0 items-center gap-1 rounded-lg border border-imperial-gold/40 bg-white/60 px-2.5 py-1 text-[11px] font-semibold text-[#2A2008] dark:bg-black/40 dark:text-[#F0D060]"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </button>
                </div>

                {/* Social medallions grid */}
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press-scale flex items-center justify-between gap-1.5 rounded-xl border border-imperial-gold/25 bg-white/40 px-3 py-2 text-left hover:border-imperial-gold/60 dark:bg-white/5"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#1F1B16] dark:text-[#F5EFE2]">
                          {s.label}
                        </p>
                        <p className="truncate text-[10px] text-[#6B5D4A] dark:text-[#F5EFE2]/60">
                          {s.handle}
                        </p>
                      </div>
                      <ExternalLink className="h-3 w-3 shrink-0 text-imperial-deep dark:text-imperial-bright" />
                    </a>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-imperial-gold/15 pt-2.5 text-[11px] text-[#6B5D4A] dark:text-[#F5EFE2]/60">
                  <span>Based in {IDENTITY.location}</span>
                  <a
                    href={`mailto:${IDENTITY.email}`}
                    className="inline-flex items-center gap-1 font-semibold text-imperial-deep dark:text-imperial-bright"
                  >
                    <Send className="h-3 w-3" />
                    <span>Send Message</span>
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      )}

      {/* ── BOTTOM FLOATING NAVIGATION DOCK ─────────────────────────────────── */}
      {viewMode === '3d' && (
        <nav
          aria-label="Basilica wings"
          className="safe-bottom pointer-events-auto flex justify-center px-3"
        >
          <div className="glass-surface no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5">
            {WINGS.map((wing) => {
              const Icon = WING_ICONS[wing.id];
              const isActive = activeWing === wing.id;
              return (
                <button
                  key={wing.id}
                  type="button"
                  onClick={() => setActiveWing(wing.id)}
                  className={`dock-pill press-scale relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-imperial-gold text-[#171207] shadow-sm'
                      : 'text-[#3D3326] hover:bg-imperial-gold/15 dark:text-[#F5EFE2]/80'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{wing.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
