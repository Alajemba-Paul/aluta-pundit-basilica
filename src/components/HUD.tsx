import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Box,
  Compass,
  Copy,
  Cpu,
  ExternalLink,
  Feather,
  Landmark,
  LayoutGrid,
  Mail,
  Mic2,
  Moon,
  Send,
  Sun,
} from 'lucide-react';
import { IDENTITY, SOCIAL_LINKS, WINGS, type WingId } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

const WING_ICONS: Record<WingId, typeof Compass> = {
  home: Compass,
  projects: Cpu,
  leadership: Landmark,
  media: Mic2,
  achievements: Award,
  guestbook: Feather,
  contact: Mail,
};

const SPRING = { type: 'spring' as const, stiffness: 520, damping: 32 };

export function HUD() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const theme = useMuseumStore((s) => s.theme);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const setGuestbookOpen = useMuseumStore((s) => s.setGuestbookOpen);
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
      {/* Subtle bottom scrim only on Home so lower-third editorial placard stays razor-sharp with zero blocking box */}
      {viewMode === '3d' && activeWing === 'home' && (
        <div className="lower-third-scrim pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[44dvh]" />
      )}

      {/* ── TOP HUD BAR ─────────────────────────────────────────────────────── */}
      <header className="safe-top pointer-events-auto flex items-center justify-between gap-2 px-4 sm:px-6">
        <motion.button
          whileTap={{ scale: 0.96 }}
          transition={SPRING}
          type="button"
          onClick={() => {
            if (viewMode === '2d') toggleViewMode();
            setActiveWing('home');
          }}
          className="glass-surface flex items-center gap-2.5 rounded-full px-3.5 py-2"
        >
          <span className="h-2 w-2 rounded-full bg-imperial-gold shadow-[0_0_8px_rgba(212,175,55,0.85)]" />
          <span className="font-display text-[11px] font-semibold tracking-[0.2em] text-[var(--text-primary)] sm:text-xs">
            PAUL THE PUNDIT
          </span>
        </motion.button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <motion.button
            whileTap={{ scale: 0.94 }}
            transition={SPRING}
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Sunlit Travertine light mode' : 'Switch to Candlelit Twilight dark mode'}
            title={isDark ? 'Sunlit Travertine' : 'Candlelit Twilight'}
            className="glass-surface flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-primary)]"
          >
            {isDark ? <Sun className="h-4 w-4 text-imperial-gold" /> : <Moon className="h-4 w-4" />}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={SPRING}
            type="button"
            onClick={toggleViewMode}
            className="glass-surface inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--text-primary)]"
          >
            {viewMode === '3d' ? (
              <>
                <LayoutGrid className="h-3.5 w-3.5 text-imperial-gold" />
                <span className="hidden sm:inline">2D Index</span>
                <span className="sm:hidden">2D</span>
              </>
            ) : (
              <>
                <Box className="h-3.5 w-3.5 text-imperial-gold" />
                <span className="hidden sm:inline">3D Basilica</span>
                <span className="sm:hidden">3D</span>
              </>
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={SPRING}
            type="button"
            onClick={() => {
              if (viewMode === '2d') toggleViewMode();
              setActiveWing('contact');
            }}
            className="cta-primary hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold tracking-wide sm:inline-flex"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Contact</span>
          </motion.button>
        </div>
      </header>

      {/* ── FLOATING CONTENT OVERLAYS ───────────────────────────────────────── */}
      {viewMode === '3d' && (
        <main className="relative flex flex-1 flex-col justify-end px-4 pb-3 sm:px-6 sm:pb-4">
          <AnimatePresence mode="wait">
            {/* 1. HOME — FRAMELESS LOWER-THIRD EDITORIAL PLACARD (NO BLOCKING CARD) */}
            {activeWing === 'home' && (
              <motion.section
                key="home-placard"
                initial={{ opacity: 0, transform: 'translateY(14px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transform: 'translateY(8px)' }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                className="pointer-events-auto mx-auto flex w-full max-w-5xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
              >
                <div className="flex items-end gap-3.5">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => openLightbox(IDENTITY.portrait, IDENTITY.fullName)}
                    className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-imperial-gold/75 shadow-xl sm:h-16 sm:w-16"
                  >
                    {!portraitFailed ? (
                      <img
                        src={IDENTITY.portrait}
                        alt={IDENTITY.fullName}
                        onError={() => setPortraitFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-[#15120F] font-display text-lg font-bold text-imperial-gold">
                        {IDENTITY.monogram}
                      </span>
                    )}
                  </motion.button>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-imperial-gold">
                      {IDENTITY.location}
                    </p>
                    <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-4xl">
                      {IDENTITY.fullName}
                    </h1>
                    <p className="mt-0.5 text-xs font-medium text-[var(--text-secondary)] sm:text-sm">
                      {IDENTITY.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-2.5 sm:max-w-sm sm:items-end sm:text-right">
                  <AnimatePresence mode="wait">
                    <motion.blockquote
                      key={quoteIdx}
                      initial={{ opacity: 0, filter: 'blur(2px)' }}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, filter: 'blur(2px)' }}
                      transition={{ duration: 0.4 }}
                      className="font-serif text-sm italic leading-snug text-[var(--text-primary)]/90"
                    >
                      “{IDENTITY.epigraphs[quoteIdx]}”
                    </motion.blockquote>
                  </AnimatePresence>

                  <div className="flex items-center gap-2">
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING}
                      type="button"
                      onClick={() => setActiveWing('projects')}
                      className="cta-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wider"
                    >
                      <span>Explore Portfolio</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING}
                      type="button"
                      onClick={() => setGuestbookOpen(true)}
                      className="glass-surface inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <Feather className="h-3.5 w-3.5 text-imperial-gold" />
                      <span>Sign Wall</span>
                    </motion.button>
                  </div>
                </div>
              </motion.section>
            )}

            {/* 2–5. ROOM HEADER PILL */}
            {activeWing !== 'home' && activeWing !== 'guestbook' && activeWing !== 'contact' && (
              <motion.div
                key={`pill-${activeWing}`}
                initial={{ opacity: 0, transform: 'translateY(10px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transform: 'translateY(6px)' }}
                transition={{ duration: 0.24 }}
                className="glass-surface mx-auto max-w-md rounded-full px-4 py-2 text-center"
              >
                <p className="text-[11px] font-medium text-[var(--text-primary)]">
                  <span className="font-semibold text-imperial-gold">{currentWing.label}</span>
                  <span className="mx-1.5 text-[var(--text-secondary)]">·</span>
                  <span className="text-[var(--text-secondary)]">Tap any pedestal to inspect</span>
                </p>
              </motion.div>
            )}

            {/* 6. GUESTBOOK — FLOATING SIGN CTA */}
            {activeWing === 'guestbook' && (
              <motion.div
                key="guestbook-cta"
                initial={{ opacity: 0, transform: 'translateY(12px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transform: 'translateY(6px)' }}
                transition={{ duration: 0.25 }}
                className="pointer-events-auto mx-auto flex flex-col items-center gap-2 text-center"
              >
                <div className="glass-surface rounded-2xl px-5 py-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-imperial-gold">
                    South-East Alcove · Visitor Wall
                  </p>
                  <p className="mt-1 font-serif text-sm italic text-[var(--text-secondary)]">
                    Etched gold plaques from previous visitors — one signature per IP
                  </p>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING}
                    type="button"
                    onClick={() => setGuestbookOpen(true)}
                    className="cta-primary mt-3 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold tracking-wider"
                  >
                    <Feather className="h-3.5 w-3.5" />
                    <span>Sign the Wall</span>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* 7. CONTACT — EXIT ALTAR */}
            {activeWing === 'contact' && (
              <motion.div
                key="contact-altar"
                initial={{ opacity: 0, transform: 'translateY(14px) scale(0.98)' }}
                animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateY(8px) scale(0.98)' }}
                transition={{ duration: 0.26 }}
                className="pointer-events-auto glass-surface mx-auto w-full max-w-lg rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-imperial-gold">
                      Exit Altar · Contact
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">
                      Connect with Paul
                    </h2>
                  </div>
                  <img
                    src="/media/paul-executive.jpg"
                    alt="Paul Uzochukwu Alajemba"
                    onClick={() =>
                      openLightbox('/media/paul-executive.jpg', 'Paul Uzochukwu Alajemba — Executive Portrait')
                    }
                    className="h-12 w-12 shrink-0 cursor-pointer rounded-full border border-imperial-gold/60 object-cover"
                  />
                </div>

                <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-[var(--hairline)] bg-black/[0.04] px-3 py-2 dark:bg-white/[0.04]">
                  <Mail className="h-4 w-4 shrink-0 text-imperial-gold" />
                  <a
                    href={`mailto:${IDENTITY.email}`}
                    className="min-w-0 flex-1 truncate text-xs font-medium text-[var(--text-primary)] hover:underline sm:text-sm"
                  >
                    {IDENTITY.email}
                  </a>
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    transition={SPRING}
                    type="button"
                    onClick={handleCopyEmail}
                    className="hairline-border inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </motion.button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hairline-border flex items-center justify-between gap-1.5 rounded-xl bg-black/[0.02] px-3 py-2 text-left transition-transform active:scale-[0.97] dark:bg-white/[0.02]"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                          {s.label}
                        </p>
                        <p className="truncate text-[10px] text-[var(--text-secondary)]">
                          {s.handle}
                        </p>
                      </div>
                      <ExternalLink className="h-3 w-3 shrink-0 text-imperial-gold" />
                    </a>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[var(--hairline)] pt-2.5 text-[11px] text-[var(--text-secondary)]">
                  <span>{IDENTITY.location}</span>
                  <a
                    href={`mailto:${IDENTITY.email}`}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]"
                  >
                    <Send className="h-3 w-3 text-imperial-gold" />
                    <span>Send Message</span>
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      )}

      {/* ── BOTTOM FLOATING DOCK WITH SLIDING layoutId INDICATOR ────────────── */}
      {viewMode === '3d' && (
        <nav
          aria-label="Portfolio sections"
          className="safe-bottom pointer-events-auto flex justify-center px-3"
        >
          <div className="glass-surface no-scrollbar flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-1">
            {WINGS.map((wing) => {
              const Icon = WING_ICONS[wing.id];
              const isActive = activeWing === wing.id;
              return (
                <motion.button
                  key={wing.id}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING}
                  type="button"
                  onClick={() => setActiveWing(wing.id)}
                  className={`dock-pill relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--cta-fg)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeDockPill"
                      transition={SPRING}
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--cta-bg)] shadow-sm"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{wing.shortLabel}</span>
                </motion.button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
