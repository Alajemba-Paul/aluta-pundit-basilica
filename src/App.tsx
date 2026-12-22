import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import {
  EXHIBITS,
  IDENTITY,
  type Exhibit,
  type ExhibitCategory,
} from './data/museumData';
import { AsciiTerminal } from './components/AsciiTerminal';
import { CaseBoardCanvas } from './components/CaseBoardCanvas';
import { ContactDrawer } from './components/ContactDrawer';
import { Lightbox } from './components/Lightbox';
import { ListView } from './components/ListView';
import { Toast } from './components/Toast';
import { usePrefersReducedMotion } from './hooks/usePreferences';
import { playLightSwitch, playPaperRustle } from './utils/soundEffects';

const STORYBOARD_MENU: { id: ExhibitCategory; label: string }[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'media', label: 'Media & Writing' },
  { id: 'achievements', label: 'Achievements' },
];

export default function App() {
  const reducedMotion = usePrefersReducedMotion();

  // Dark room -> tungsten bulb ignition (auto-ignites after 2.5s or on tap)
  const [lit, setLit] = useState(() => reducedMotion);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [viewMode, setViewMode] = useState<'board' | 'dossier'>('board');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; caption?: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [focusRequest, setFocusRequest] = useState<{
    target: 'home' | 'guestbook' | string;
    nonce: number;
  }>({ target: 'home', nonce: 0 });

  // Live Storyboard Mode
  const [storyboard, setStoryboard] = useState<{
    category: ExhibitCategory;
    index: number;
  } | null>(null);

  const storyboardItems = useMemo(() => {
    if (!storyboard) return [];
    return EXHIBITS.filter((e) => e.wing === storyboard.category);
  }, [storyboard]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  const igniteLight = useCallback(() => {
    setLit((alreadyLit) => {
      if (alreadyLit) return true;
      playLightSwitch(soundEnabled);
      return true;
    });
  }, [soundEnabled]);

  useEffect(() => {
    if (lit || reducedMotion) return;
    const timer = window.setTimeout(() => {
      setLit(true);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [lit, reducedMotion]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Close [ CASE FILES ] dropdown on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const openExhibit = useCallback(
    (exhibit: Exhibit, keepStoryboard = false) => {
      playPaperRustle(soundEnabled);
      setContactOpen(false);
      setSelectedExhibit(exhibit);
      if (!keepStoryboard) setStoryboard(null);
      setFocusRequest((prev) => ({ target: exhibit.id, nonce: prev.nonce + 1 }));
    },
    [soundEnabled],
  );

  const dismissSpotlight = useCallback(() => {
    setSelectedExhibit(null);
    setStoryboard(null);
    setFocusRequest((prev) => ({ target: 'home', nonce: prev.nonce + 1 }));
  }, []);

  const startStoryboard = (category: ExhibitCategory) => {
    setMenuOpen(false);
    if (viewMode === 'dossier') {
      document.getElementById(`dossier-${category}`)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const items = EXHIBITS.filter((e) => e.wing === category);
    if (items.length === 0) return;
    setStoryboard({ category, index: 0 });
    openExhibit(items[0], true);
  };

  const stepStoryboard = (delta: number) => {
    if (!storyboard || storyboardItems.length === 0) return;
    const nextIdx =
      (storyboard.index + delta + storyboardItems.length) % storyboardItems.length;
    setStoryboard({ ...storyboard, index: nextIdx });
    openExhibit(storyboardItems[nextIdx], true);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playLightSwitch(true);
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-[100dvh] w-full overflow-hidden bg-black text-[#F4EFE6]">
        {/* Main illuminated experience (behind the dark room overlay until ignition) */}
        <div
          className={[
            'h-full w-full',
            lit && !reducedMotion ? 'bulb-ignite' : lit ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        >
          {viewMode === 'board' ? (
            <CaseBoardCanvas
              selectedExhibitId={selectedExhibit?.id ?? null}
              focusRequest={focusRequest}
              onSelectExhibit={(ex) => openExhibit(ex, false)}
              onDismissSpotlight={dismissSpotlight}
              onToast={showToast}
            />
          ) : (
            <ListView
              onSelectExhibit={(ex) => {
                playPaperRustle(soundEnabled);
                setSelectedExhibit(ex);
              }}
              onToast={showToast}
            />
          )}

          {/* Minimal Top Controls — NO bottom dock */}
          <header className="safe-top pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between px-3 sm:px-5">
            {/* [ CASE FILES ] trigger + dropdown */}
            <div ref={menuRef} className="pointer-events-auto relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="ctrl-press rounded-[2px] border border-[rgba(244,239,230,0.22)] bg-[#0A0908]/95 px-3 py-1.5 font-mono text-[11px] font-medium tracking-[0.06em] text-[#F4EFE6]"
              >
                [ CASE FILES ]
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    role="menu"
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: 'top left' }}
                    className="crt-terminal mt-2 w-56 overflow-hidden py-1 font-mono text-[11.5px]"
                  >
                    {STORYBOARD_MENU.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => startStoryboard(item.id)}
                        className="menu-item-hover flex w-full items-center justify-between px-3 py-2 text-left text-[#4ADE80]"
                      >
                        <span>{item.label}</span>
                        <span className="text-[9.5px] text-[#22C55E]/70">
                          {EXHIBITS.filter((e) => e.wing === item.id).length}
                        </span>
                      </button>
                    ))}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setSelectedExhibit(null);
                        setStoryboard(null);
                        setContactOpen(false);
                        if (viewMode === 'dossier') {
                          document
                            .getElementById('dossier-guestbook')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        } else {
                          setFocusRequest((prev) => ({
                            target: 'guestbook',
                            nonce: prev.nonce + 1,
                          }));
                        }
                      }}
                      className="menu-item-hover flex w-full items-center justify-between px-3 py-2 text-left text-[#4ADE80]"
                    >
                      <span>Guestbook</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        if (viewMode === 'dossier') {
                          document
                            .getElementById('dossier-contact')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        } else {
                          setSelectedExhibit(null);
                          setStoryboard(null);
                          setContactOpen(true);
                        }
                      }}
                      className="menu-item-hover flex w-full items-center justify-between px-3 py-2 text-left text-[#4ADE80]"
                    >
                      <span>Contact</span>
                    </button>

                    <div className="my-1 border-t border-[rgba(74,222,128,0.22)]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setSelectedExhibit(null);
                        setStoryboard(null);
                        setContactOpen(false);
                        setViewMode((m) => (m === 'board' ? 'dossier' : 'board'));
                      }}
                      className="menu-item-hover flex w-full items-center justify-between px-3 py-2 text-left text-[#86EFAC]"
                    >
                      <span>
                        {viewMode === 'board' ? 'Plain Text Dossier' : 'Return to Case Board'}
                      </span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Brand mark (desktop) + optional muted-by-default sound toggle */}
            <div className="pointer-events-auto flex items-center gap-2">
              <span className="hidden rounded-[2px] border border-[rgba(244,239,230,0.12)] bg-[#0A0908]/90 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-[#C5BAA8] sm:inline-block">
                {IDENTITY.brand.toUpperCase()}
              </span>
              <button
                type="button"
                onClick={handleToggleSound}
                aria-label={soundEnabled ? 'Mute sound' : 'Turn sound on'}
                className="ctrl-press inline-flex items-center gap-1.5 rounded-[2px] border border-[rgba(244,239,230,0.18)] bg-[#0A0908]/95 px-2.5 py-1.5 font-mono text-[10px] text-[#C5BAA8]"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#4ADE80]" strokeWidth={1.75} />
                    <span className="hidden sm:inline">Sound On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[#8A8073]" strokeWidth={1.75} />
                    <span className="hidden sm:inline">Sound Off</span>
                  </>
                )}
              </button>
            </div>
          </header>

          {/* Phosphor-green ASCII Terminal when an exhibit is spotlighted */}
          {selectedExhibit && (
            <AsciiTerminal
              exhibit={selectedExhibit}
              soundEnabled={soundEnabled}
              storyboardActive={storyboard !== null}
              onClose={dismissSpotlight}
              onOpenLightbox={(src, caption) => setLightbox({ src, caption })}
            />
          )}

          {/* Minimal Live Storyboard bar (only visible while stepping through a category) */}
          {storyboard && storyboardItems.length > 0 && (
            <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-[55] flex justify-center px-3">
              <div className="crt-terminal pointer-events-auto flex items-center gap-2 px-2.5 py-1.5 font-mono text-[10.5px] sm:gap-3 sm:px-3.5">
                <button
                  type="button"
                  onClick={() => stepStoryboard(-1)}
                  className="ctrl-press text-[#4ADE80] hover:text-[#86EFAC]"
                >
                  [ PREV ]
                </button>
                <span className="tabular-nums text-[#22C55E]/85">
                  {storyboard.index + 1} / {storyboardItems.length}
                </span>
                <button
                  type="button"
                  onClick={() => stepStoryboard(1)}
                  className="ctrl-press text-[#4ADE80] hover:text-[#86EFAC]"
                >
                  [ NEXT → ]
                </button>
                <button
                  type="button"
                  onClick={dismissSpotlight}
                  className="ctrl-press border-l border-[rgba(74,222,128,0.28)] pl-2 text-[#86EFAC] sm:pl-3"
                >
                  [ EXIT ]
                </button>
              </div>
            </div>
          )}

          <ContactDrawer
            open={contactOpen}
            onClose={() => setContactOpen(false)}
            onToast={showToast}
          />

          <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
          <Toast message={toastMessage} />
        </div>

        {/* Pure black dark-room opening overlay (tap anywhere or auto-ignites at 2.5s) */}
        {!lit && (
          <button
            type="button"
            onClick={igniteLight}
            aria-label="Turn on the light"
            className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black px-6 text-center"
          >
            <span className="font-mono text-[12px] tracking-[0.08em] text-[#C5BAA8]">
              Tap anywhere to turn on the light
            </span>
          </button>
        )}
      </div>
    </MotionConfig>
  );
}
