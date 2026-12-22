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
  Sun,
} from 'lucide-react';
import { IDENTITY, SOCIAL_LINKS, WINGS, type WingId } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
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

const SPRING = { type: 'spring' as const, stiffness: 520, damping: 32 };

export function HUD() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const theme = useMuseumStore((s) => s.theme);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const introComplete = useMuseumStore((s) => s.introComplete);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const setGuestbookOpen = useMuseumStore((s) => s.setGuestbookOpen);
  const toggleTheme = useMuseumStore((s) => s.toggleTheme);
  const toggleViewMode = useMuseumStore((s) => s.toggleViewMode);
  const showToast = useMuseumStore((s) => s.showToast);
  const openLightbox = useMuseumStore((s) => s.openLightbox);
  const reducedMotion = usePrefersReducedMotion();

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [portraitFailed, setPortraitFailed] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setQuoteIdx((i) => (i + 1) % IDENTITY.epigraphs.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  const currentWing = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];
  const isDark = theme === 'candlelit-dark';
  const showHomePlaque = activeWing === 'home' && (introComplete || reducedMotion);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      showToast('Email inscribed to clipboard');
    } catch {
      showToast(IDENTITY.email);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
      {/* Subtle bottom scrim only on Home */}
      {viewMode === '3d' && activeWing === 'home' && (
        <div className="lower-third-scrim pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[42dvh]" />
      )}

      {/* ── TOP HUD BAR (Hidden silently during first 1.2s of entry sequence) ── */}
      <motion.header
        initial={false}
        animate={{ opacity: introComplete || reducedMotion || viewMode === '2d' ? 1 : 0 }}
        transition={{ duration: 0.45 }}
        className="safe-top pointer-events-auto flex items-center justify-between gap-2 px-4 sm:px-6"
      >
        <motion.button
          whileTap={{ scale: 0.96 }}
          transition={SPRING}
          type="button"
          onClick={() => {
            if (viewMode === '2d') toggleViewMode();
            setActiveWing('home');
          }}
          className="specular-press glass-surface flex items-center gap-2 rounded-full px-3 py-1.5"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/12 font-display text-[9px] font-bold text-[#8E6F1A] dark:text-[#D4AF37]">
            {IDENTITY.monogram}
          </span>
          <span className="font-display text-[11px] font-semibold tracking-[0.18em] text-[var(--text-primary)] sm:text-xs">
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
            className="specular-press glass-surface flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-primary)]"
          >
            {isDark ? <Sun className="h-4 w-4 text-[#D4AF37]" /> : <Moon className="h-4 w-4" />}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={SPRING}
            type="button"
            onClick={toggleViewMode}
            className="specular-press glass-surface inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--text-primary)]"
          >
            {viewMode === '3d' ? (
              <>
                <LayoutGrid className="h-3.5 w-3.5 text-[#8E6F1A] dark:text-[#D4AF37]" />
                <span className="hidden sm:inline">2D Index</span>
                <span className="sm:hidden">2D</span>
              </>
            ) : (
              <>
                <Box className="h-3.5 w-3.5 text-[#8E6F1A] dark:text-[#D4AF37]" />
                <span className="hidden sm:inline">3D Museum</span>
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
            className="specular-press cta-primary hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold tracking-wide sm:inline-flex"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Contact</span>
          </motion.button>
        </div>
      </motion.header>

      {/* ── CENTER OVERLAYS ─────────────────────────────────────────────────── */}
      {viewMode === '3d' && (
        <main className="relative flex flex-1 flex-col justify-end px-4 pb-3 sm:px-6 sm:pb-4">
          <AnimatePresence mode="wait">
            {/* 1. HOME — PHYSICAL STONE FLOOR PLAQUE (slight perspective tilt + hairline gold bevel) */}
            {showHomePlaque && (
              <motion.section
                key="home-stone-plaque"
                initial={{ opacity: 0, transform: 'translateY(18px) scale(0.985)' }}
                animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateY(10px) scale(0.985)' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="pointer-events-auto stone-plaque mx-auto w-full max-w-4xl rounded-xl px-4 py-3.5 sm:px-6 sm:py-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => openLightbox(IDENTITY.portrait, IDENTITY.fullName)}
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#D4AF37]/75 shadow-lg sm:h-14 sm:w-14"
                    >
                      {!portraitFailed ? (
                        <img
                          src={IDENTITY.portrait}
                          alt={IDENTITY.fullName}
                          onError={() => setPortraitFailed(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center bg-[#15120F] font-display text-base font-bold text-[#D4AF37]">
                          {IDENTITY.monogram}
                        </span>
                      )}
                    </motion.button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded border border-[#D4AF37]/45 bg-[#D4AF37]/10 px-1.5 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8E6F1A] dark:text-[#D4AF37]">
                          {IDENTITY.monogram} · {IDENTITY.brand}
                        </span>
                        <span className="text-[10px] tracking-wide text-[var(--text-secondary)]">
                          {IDENTITY.location}
                        </span>
                      </div>
                      <h1 className="mt-1 font-display text-xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl">
                        {IDENTITY.fullName}
                      </h1>
                      <p className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
                        {IDENTITY.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2.5 sm:max-w-xs sm:items-end sm:text-right">
                    <AnimatePresence mode="wait">
                      <motion.blockquote
                        key={quoteIdx}
                        initial={{ opacity: 0, transform: 'scale(0.98)' }}
                        animate={{ opacity: 1, transform: 'scale(1)' }}
                        exit={{ opacity: 0, transform: 'scale(0.985)' }}
                        transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
                        className="font-serif text-[13px] italic leading-snug text-[var(--text-primary)]/90 sm:text-sm"
                      >
                        “{IDENTITY.epigraphs[quoteIdx]}”
                      </motion.blockquote>
                    </AnimatePresence>

                    <button
                      type="button"
                      onClick={() => setActiveWing('projects')}
                      className="specular-press architectural-cta inline-flex items-center gap-2 rounded-md px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em]"
                    >
                      <span>Explore the Museum</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8E6F1A] dark:text-[#D4AF37]" />
                    </button>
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
                className="glass-surface mx-auto max-w-xs rounded-full px-3.5 py-1.5 text-center sm:max-w-md"
              >
                <p className="text-[11px] font-medium text-[var(--text-primary)]">
                  <span className="font-semibold text-[#8E6F1A] dark:text-[#D4AF37]">
                    {currentWing.label}
                  </span>
                  <span className="mx-1.5 text-[var(--text-secondary)]">·</span>
                  <span className="text-[var(--text-secondary)]">{currentWing.roomTitle}</span>
                </p>
                <p className="text-[10px] text-[var(--text-secondary)]">Drag to look around · tap a plinth to read</p>
              </motion.div>
            )}

            {/* 6. GUESTBOOK */}
            {activeWing === 'guestbook' && (
              <motion.div
                key="guestbook-cta"
                initial={{ opacity: 0, transform: 'translateY(12px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transform: 'translateY(6px)' }}
                transition={{ duration: 0.25 }}
                className="pointer-events-auto mx-auto text-center"
              >
                <div className="stone-plaque rounded-xl px-5 py-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6F1A] dark:text-[#D4AF37]">
                    South-East Alcove · Guestbook
                  </p>
                  <p className="mt-1 font-serif text-sm italic text-[var(--text-secondary)]">
                    Illuminated stone wall · One signature per IP
                  </p>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING}
                    type="button"
                    onClick={() => setGuestbookOpen(true)}
                    className="specular-press cta-primary mt-3 inline-flex items-center gap-2 rounded-md px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em]"
                  >
                    <Feather className="h-3.5 w-3.5" />
                    <span>Sign the Wall</span>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* 7. CONTACT — EXIT ALTAR WITH OFFICIAL MONOCHROME LOGO MEDALLIONS */}
            {activeWing === 'contact' && (
              <motion.div
                key="contact-altar"
                initial={{ opacity: 0, transform: 'translateY(14px) scale(0.98)' }}
                animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateY(8px) scale(0.98)' }}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="pointer-events-auto glass-surface mx-auto w-full max-w-lg rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6F1A] dark:text-[#D4AF37]">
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
                      openLightbox('/media/paul-executive.jpg', 'Paul Uzochukwu Alajemba')
                    }
                    className="h-11 w-11 shrink-0 cursor-pointer rounded-full border border-[#D4AF37]/60 object-cover"
                  />
                </div>

                {/* Email row with official medallion + copy */}
                <div className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-[var(--hairline)] bg-black/[0.03] px-3 py-2 dark:bg-white/[0.03]">
                  <SocialMedallion kind="email" />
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
                    className="specular-press hairline-border inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </motion.button>
                </div>

                {/* Ordered Official Platform Logo Medallions */}
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="specular-press group hairline-border flex items-center gap-2 rounded-xl bg-black/[0.02] px-2.5 py-2 transition-colors hover:border-[#D4AF37]/55 active:scale-[0.97] dark:bg-white/[0.02]"
                    >
                      <SocialMedallion kind={s.kind} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                          {s.label}
                        </p>
                        <p className="truncate text-[9.5px] text-[var(--text-secondary)]">
                          {s.handle}
                        </p>
                      </div>
                      <ExternalLink className="h-2.5 w-2.5 shrink-0 text-[#8E6F1A] opacity-60 transition-opacity group-hover:opacity-100 dark:text-[#D4AF37]" />
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      )}

      {/* ── BOTTOM FLOATING DOCK WITH SLIDING layoutId INDICATOR ────────────── */}
      {viewMode === '3d' && (
        <motion.nav
          initial={false}
          animate={{ opacity: introComplete || reducedMotion ? 1 : 0 }}
          transition={{ duration: 0.4 }}
          aria-label="Portfolio sections"
          className="safe-bottom pointer-events-auto flex justify-center px-2.5"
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
                  className={`dock-pill specular-press relative flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-medium transition-colors sm:px-3 sm:text-xs ${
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
        </motion.nav>
      )}
    </div>
  );
}
