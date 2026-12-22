import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BadgeCheck, Check, Copy, RotateCcw } from 'lucide-react';
import { AgenticBuildOverlay } from './components/AgenticBuildOverlay';
import { GuestbookSection } from './components/GuestbookSection';
import { LightboxModal } from './components/LightboxModal';
import {
  AnimatedMetric,
  ArrowLink,
  BlueprintFrame,
  ThemeToggle,
  TiltProjectCard,
} from './components/MotionPrimitives';
import { ProjectDrawer, type SelectedRecord } from './components/ProjectDrawer';
import { SocialMedallion } from './components/SocialMedallions';
import { ToastBanner } from './components/ToastBanner';
import {
  ACHIEVEMENTS,
  IDENTITY,
  LEADERSHIP,
  MEDIA_AND_WRITING,
  NAV_ITEMS,
  PROJECTS,
  SOCIAL_LINKS,
  TECH_STACK,
  type SectionId,
} from './data/museumData';
import { usePrefersReducedMotion } from './hooks/usePreferences';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [isDark, setIsDark] = useState(true); // Locked Dark Mode on Load
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [assembling, setAssembling] = useState(!reducedMotion);
  const [buildRunId, setBuildRunId] = useState(0);

  const [selected, setSelected] = useState<SelectedRecord | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; caption?: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  // Sync theme class + theme-color meta
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.getElementById('theme-color-meta');
    if (isDark) {
      root.classList.add('dark');
      meta?.setAttribute('content', '#0A0A0B');
    } else {
      root.classList.remove('dark');
      meta?.setAttribute('content', '#F6F4EF');
    }
  }, [isDark]);

  // Subtle quote rotation
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setQuoteIdx((i) => (i + 1) % IDENTITY.quotes.length);
    }, 6200);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  // Track active section while scrolling
  useEffect(() => {
    const ids = NAV_ITEMS.map((n) => n.id);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setBuildRunId((n) => n + 1);
    setAssembling(true);
  };

  const handleJump = (id: SectionId) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
    } catch {
      // ignore clipboard denial
    }
    setCopiedEmail(true);
    showToast('Email copied');
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const featuredProjects = PROJECTS.filter((p) => p.featured);
  const moreProjects = PROJECTS.filter((p) => !p.featured);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text-primary)]">
        {/* Agentic Build Multi-Agent Assembly Overlay (~2.5s, skippable, replayable) */}
        <AgenticBuildOverlay
          key={buildRunId}
          active={assembling}
          onComplete={() => setAssembling(false)}
          onSkip={() => setAssembling(false)}
        />

        {/* Minimal Sticky Top Header */}
        <header className="safe-top sticky top-0 z-40 bg-[var(--bg)]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5 sm:px-8">
            <button
              type="button"
              onClick={() => handleJump('home')}
              className="press-97 flex items-center gap-2.5 text-sm font-semibold text-[var(--text-primary)]"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[var(--surface-subtle)] font-mono text-[10px] font-medium text-[#D4AF37]">
                {IDENTITY.monogram}
              </span>
              <span>{IDENTITY.brand}</span>
            </button>

            <div className="flex items-center gap-3">
              <ThemeToggle isDark={isDark} onToggle={() => setIsDark((d) => !d)} />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl space-y-24 px-5 pb-32 pt-10 sm:space-y-28 sm:px-8 sm:pt-14">
          {/* ── 1. HOME ─────────────────────────────────────────────────────── */}
          <section id="home" className="scroll-mt-24">
            <BlueprintFrame assembling={assembling} coord="hero · 0,0">
              <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between sm:gap-12">
                <div className="min-w-0 flex-1 space-y-5">
                  <h1 className="text-3xl font-semibold leading-[1.12] text-[var(--text-primary)] sm:text-5xl">
                    {IDENTITY.fullName}
                  </h1>

                  <p className="text-[15px] text-[var(--text-secondary)] sm:text-base">
                    {IDENTITY.subtitle}
                  </p>

                  <p className="text-sm text-[var(--text-secondary)]">{IDENTITY.location}</p>

                  <div className="min-h-[3.2rem] max-w-[52ch] pt-1">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={quoteIdx}
                        initial={{ opacity: 0, filter: 'blur(3px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(3px)' }}
                        transition={{ duration: 0.28, ease: EASE_OUT }}
                        className="text-sm leading-relaxed text-[var(--text-secondary)]"
                      >
                        “{IDENTITY.quotes[quoteIdx]}”
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => handleJump('projects')}
                      className="cta-shimmer press-97 rounded-md bg-[#141210] px-5 py-2.5 text-sm font-medium text-[#F6F4EF] hover:opacity-90 dark:bg-[#F4F1EC] dark:text-[#0A0A0B]"
                    >
                      Explore projects
                    </button>
                    <button
                      type="button"
                      onClick={() => handleJump('contact')}
                      className="press-97 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Get in touch
                    </button>
                  </div>
                </div>

                {/* Hero Portrait — crisp monochrome default → natural color + 1.02 zoom on hover/tap */}
                <div className="shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => setLightbox({ src: IDENTITY.portrait, caption: IDENTITY.fullName })}
                    className="group relative block h-56 w-48 overflow-hidden rounded-sm border border-[var(--hairline)] bg-[var(--surface)] sm:h-72 sm:w-60"
                  >
                    {!portraitFailed ? (
                      <img
                        src={IDENTITY.portrait}
                        alt={IDENTITY.fullName}
                        onError={() => setPortraitFailed(true)}
                        className="h-full w-full object-cover grayscale contrast-[1.06] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] group-hover:grayscale-0 group-active:scale-[1.02] group-active:grayscale-0"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-3xl font-semibold text-[#D4AF37]">
                        {IDENTITY.monogram}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Key metrics with number pop-in */}
              <div className="mt-12 grid grid-cols-3 gap-6 border-t border-[var(--hairline)] pt-8">
                {IDENTITY.metrics.map((m) => (
                  <AnimatedMetric key={m.label} {...m} />
                ))}
              </div>
            </BlueprintFrame>
          </section>

          {/* ── 2. PROJECTS ─────────────────────────────────────────────────── */}
          <section id="projects" className="scroll-mt-24 space-y-10">
            <BlueprintFrame assembling={assembling} coord="projects · 4 featured" delay={0.05}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                  Projects
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Protocols, products, and research. Select any card to inspect.
                </p>
              </div>

              {/* Featured 3D Tilt + Cursor Glare Cards */}
              <div className="grid gap-4 sm:grid-cols-2">
                {featuredProjects.map((project, idx) => (
                  <motion.div
                    key={project.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.32, delay: idx * 0.04, ease: EASE_OUT }}
                  >
                    <TiltProjectCard
                      onClick={() => setSelected({ kind: 'project', data: project })}
                      className="h-full"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-semibold text-[var(--text-primary)]">
                              {project.title}
                            </h3>
                            {project.verified && (
                              <BadgeCheck className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {project.role}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.description}
                      </p>

                      {project.link && (
                        <div className="mt-5">
                          <ArrowLink
                            href={project.link.url}
                            label={project.link.label}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                      )}
                    </TiltProjectCard>
                  </motion.div>
                ))}
              </div>

              {/* Additional Projects & Research (clean unboxed staggered rows) */}
              <div className="mt-10 divide-y divide-[var(--hairline)]">
                {moreProjects.map((project, idx) => (
                  <motion.div
                    key={project.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.26, delay: idx * 0.03, ease: EASE_OUT }}
                    onClick={() => setSelected({ kind: 'project', data: project })}
                    className="group cursor-pointer py-5 transition-colors"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-[15px] font-medium text-[var(--text-primary)] group-hover:text-[#D4AF37]">
                          {project.title}
                        </h3>
                        {project.verified && (
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                        )}
                      </div>
                      {project.period && (
                        <span className="text-xs text-[var(--text-secondary)]">
                          {project.period}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                      {project.description}
                    </p>
                    {project.link && (
                      <div className="mt-2.5">
                        <ArrowLink
                          href={project.link.url}
                          label={project.link.label}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Compact Tech Stack (plain clean typography, zero pill clutter) */}
              <div className="mt-10 grid gap-6 rounded-lg bg-[var(--surface)] p-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-medium text-[var(--text-primary)]">
                    Languages & Frameworks
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {TECH_STACK.languages.join(' · ')}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-[var(--text-primary)]">
                    Tools & Infrastructure
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {TECH_STACK.tools.join(' · ')}
                  </p>
                </div>
              </div>
            </BlueprintFrame>
          </section>

          {/* ── 3. LEADERSHIP ───────────────────────────────────────────────── */}
          <section id="leadership" className="scroll-mt-24">
            <BlueprintFrame assembling={assembling} coord="leadership · 7 roles" delay={0.08}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                  Leadership
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Governance, student representation, and community service.
                </p>
              </div>

              <div className="divide-y divide-[var(--hairline)]">
                {LEADERSHIP.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.26, delay: idx * 0.03, ease: EASE_OUT }}
                    onClick={() => setSelected({ kind: 'entry', data: item })}
                    className="group cursor-pointer py-5"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <h3 className="text-[15px] font-medium text-[var(--text-primary)] group-hover:text-[#D4AF37]">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                          {item.period}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.role}</p>
                    <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                    {item.link && (
                      <div className="mt-2.5">
                        <ArrowLink
                          href={item.link.url}
                          label={item.link.label}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </BlueprintFrame>
          </section>

          {/* ── 4. MEDIA & WRITING ──────────────────────────────────────────── */}
          <section id="media" className="scroll-mt-24">
            <BlueprintFrame assembling={assembling} coord="media · 4 items" delay={0.1}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                  Media & Writing
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Sports media, campus journalism, and essays.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {MEDIA_AND_WRITING.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.26, delay: idx * 0.03, ease: EASE_OUT }}
                    onClick={() => setSelected({ kind: 'entry', data: item })}
                    className="group cursor-pointer rounded-lg bg-[var(--surface)] p-5 transition-colors hover:bg-[var(--surface-subtle)]"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                          {item.period}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.role}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                    {item.link && (
                      <div className="mt-4">
                        <ArrowLink
                          href={item.link.url}
                          label={item.link.label}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </BlueprintFrame>
          </section>

          {/* ── 5. ACHIEVEMENTS ─────────────────────────────────────────────── */}
          <section id="achievements" className="scroll-mt-24">
            <BlueprintFrame assembling={assembling} coord="achievements · 4 items" delay={0.12}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                  Achievements
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Academic honors, athletics, mind sports, and early milestones.
                </p>
              </div>

              <div className="divide-y divide-[var(--hairline)]">
                {ACHIEVEMENTS.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.26, delay: idx * 0.03, ease: EASE_OUT }}
                    onClick={() => setSelected({ kind: 'entry', data: item })}
                    className="group cursor-pointer py-5"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <h3 className="text-[15px] font-medium text-[var(--text-primary)] group-hover:text-[#D4AF37]">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                          {item.period}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                    {item.link && (
                      <div className="mt-2.5">
                        <ArrowLink
                          href={item.link.url}
                          label={item.link.label}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </BlueprintFrame>
          </section>

          {/* ── 6. GUESTBOOK ────────────────────────────────────────────────── */}
          <section id="guestbook" className="scroll-mt-24">
            <BlueprintFrame assembling={assembling} coord="guestbook · d1" delay={0.14}>
              <GuestbookSection onToast={showToast} />
            </BlueprintFrame>
          </section>

          {/* ── 7. CONTACT ──────────────────────────────────────────────────── */}
          <section id="contact" className="scroll-mt-24">
            <BlueprintFrame assembling={assembling} coord="contact · 7 links" delay={0.16}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                  Contact
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Open to engineering roles, Web3 architecture, and research collaborations.
                </p>
              </div>

              {/* Copy Email row with scale+opacity+blur icon swap */}
              <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg bg-[var(--surface)] p-4">
                <SocialMedallion kind="email" />
                <a
                  href={`mailto:${IDENTITY.email}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--text-primary)] hover:underline"
                >
                  {IDENTITY.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="press-97 inline-flex items-center gap-1.5 rounded-md bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copiedEmail ? (
                      <motion.span
                        key="check"
                        initial={{ opacity: 0, scale: 0.7, filter: 'blur(3px)' }}
                        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, scale: 0.7, filter: 'blur(3px)' }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-1.5 text-[#D4AF37]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy"
                        initial={{ opacity: 0, scale: 0.7, filter: 'blur(3px)' }}
                        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, scale: 0.7, filter: 'blur(3px)' }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {SOCIAL_LINKS.filter((s) => s.kind !== 'email').map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press-97 group flex items-center gap-3 rounded-lg bg-[var(--surface)] p-3.5 transition-colors hover:bg-[var(--surface-subtle)]"
                  >
                    <SocialMedallion kind={s.kind} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)]">{s.label}</p>
                      <p className="truncate text-xs text-[var(--text-secondary)]">{s.handle}</p>
                    </div>
                  </a>
                ))}
              </div>
            </BlueprintFrame>
          </section>
        </main>

        {/* Compact Floating Bottom Bar: layoutId nav tabs + telemetry dot + Replay */}
        <nav
          aria-label="Section navigation"
          className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3"
        >
          <div className="dock-surface pointer-events-auto flex max-w-full items-center gap-1 rounded-full px-1.5 py-1.5">
            <div className="no-scrollbar flex items-center gap-0.5 overflow-x-auto">
              {NAV_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleJump(item.id)}
                    className={`press-97 relative shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'text-[#F6F4EF] dark:text-[#0A0A0B]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{ duration: 0.24, ease: [0.65, 0, 0.35, 1] }}
                        className="absolute inset-0 -z-10 rounded-full bg-[#141210] dark:bg-[#F4F1EC]"
                      />
                    )}
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden">{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <span
              className="mx-1 hidden h-4 w-px bg-[var(--hairline)] md:block"
              aria-hidden="true"
            />

            <span
              className="hidden items-center gap-1.5 px-2 font-mono text-[10px] text-[var(--text-secondary)] md:flex"
              aria-live="polite"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  assembling ? 'bg-[#E0533C]' : 'bg-[#D4AF37]'
                }`}
              />
              {assembling ? '3 agents · building' : '3 agents · ready'}
            </span>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay agentic build animation"
              title="Replay build"
              className="press-97 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </nav>

        {/* Project / Entry Inspection Drawer with optional 3D WireframeObject hologram */}
        <ProjectDrawer
          selected={selected}
          isDark={isDark}
          onClose={() => setSelected(null)}
          onOpenLightbox={(src, caption) => setLightbox({ src, caption })}
        />

        {/* Lightbox */}
        <LightboxModal
          src={lightbox?.src ?? null}
          caption={lightbox?.caption}
          onClose={() => setLightbox(null)}
        />

        {/* Toast */}
        <ToastBanner message={toast} />
      </div>
    </MotionConfig>
  );
}

export default App;
