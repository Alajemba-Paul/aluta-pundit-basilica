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
import { BioTerminal } from './components/BioTerminal';
import { CaseBoardCanvas } from './components/CaseBoardCanvas';
import { ContactDrawer } from './components/ContactDrawer';
import { EvidencePuzzle } from './components/EvidencePuzzle';
import { Lightbox } from './components/Lightbox';
import { ListView } from './components/ListView';
import { PullChain } from './components/PullChain';
import { Toast } from './components/Toast';
import { usePrefersReducedMotion } from './hooks/usePreferences';
import {
  getAudioTrackLabel,
  nextAudioTrack,
  playLightSwitch,
  playPaperRustle,
  setAudioState,
  stopAudio,
  type AudioTrack,
} from './utils/soundEffects';

const STORYBOARD_MENU: { id: ExhibitCategory; label: string }[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'media', label: 'Media & Writing' },
  { id: 'achievements', label: 'Achievements' },
];

export default function App() {
  const reducedMotion = usePrefersReducedMotion();

  const [lit, setLit] = useState(() => reducedMotion);
  const [userToggledLight, setUserToggledLight] = useState(false);
  const [audioTrack, setAudioTrack] = useState<AudioTrack>('off');
  const [isTyping, setIsTyping] = useState(false);

  const [viewMode, setViewMode] = useState<'board' | 'dossier'>('board');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);
  const [bioOpen, setBioOpen] = useState(false);
  const [puzzleOpen, setPuzzleOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; caption?: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [focusRequest, setFocusRequest] = useState<{
    target: 'home' | 'guestbook' | string;
    nonce: number;
  }>({ target: 'home', nonce: 0 });

  const [storyboard, setStoryboard] = useState<{
    category: ExhibitCategory;
    index: number;
  } | null>(null);

  const storyboardItems = useMemo(() => {
    if (!storyboard) return [];
    return EXHIBITS.filter((e) => e.wing === storyboard.category);
  }, [storyboard]);

  const soundEnabled = audioTrack !== 'off';

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  // Smooth HTML5 <audio> volume ducking (0.28 idle -> 0.10 during typewriter/storyboard)
  useEffect(() => {
    const ducked = isTyping || storyboard !== null || bioOpen;
    setAudioState(audioTrack, ducked, (_track, src) => {
      showToast(`Upload ${src} to enable music — SFX active`);
    });
  }, [audioTrack, isTyping, storyboard, bioOpen, showToast]);

  const toggleLight = useCallback(() => {
    setUserToggledLight(true);
    playLightSwitch(soundEnabled);
    setLit((prev) => !prev);
  }, [soundEnabled]);

  useEffect(() => {
    if (lit || userToggledLight || reducedMotion) return;
    const timer = window.setTimeout(() => {
      setLit(true);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [lit, userToggledLight, reducedMotion]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      stopAudio();
    };
  }, []);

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
      setBioOpen(false);
      setPuzzleOpen(false);
      setSelectedExhibit(exhibit);
      if (!keepStoryboard) setStoryboard(null);
      setFocusRequest((prev) => ({ target: exhibit.id, nonce: prev.nonce + 1 }));
    },
    [soundEnabled],
  );

  const dismissSpotlight = useCallback(() => {
    setSelectedExhibit(null);
    setStoryboard(null);
    setIsTyping(false);
    setFocusRequest((prev) => ({ target: 'home', nonce: prev.nonce + 1 }));
  }, []);

  const startStoryboard = (category: ExhibitCategory) => {
    setMenuOpen(false);
    setBioOpen(false);
    setPuzzleOpen(false);
    setContactOpen(false);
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

  const cycleAudioTrack = () => {
    setAudioTrack((prev) => nextAudioTrack(prev));
  };

  const trackLabel = getAudioTrackLabel(audioTrack);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-[100dvh] w-full overflow-hidden bg-black text-[#F4EFE6]">
        <div
          className={[
            'h-full w-full',
            lit && !reducedMotion ? 'bulb-ignite' : lit ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        >
          {viewMode === 'board' ? (
            <CaseBoardCanvas
              lit={lit}
              selectedExhibitId={selectedExhibit?.id ?? null}
              focusRequest={focusRequest}
              onSelectExhibit={(ex) => openExhibit(ex, false)}
              onToggleLight={toggleLight}
              onOpenPuzzle={() => {
                playPaperRustle(soundEnabled);
                setSelectedExhibit(null);
                setStoryboard(null);
                setBioOpen(false);
                setContactOpen(false);
                setPuzzleOpen(true);
              }}
              onOpenContact={() => {
                playPaperRustle(soundEnabled);
                setSelectedExhibit(null);
                setStoryboard(null);
                setBioOpen(false);
                setPuzzleOpen(false);
                setContactOpen(true);
              }}
              onOpenBio={() => {
                playPaperRustle(soundEnabled);
                setSelectedExhibit(null);
                setStoryboard(null);
                setContactOpen(false);
                setPuzzleOpen(false);
                setBioOpen(true);
              }}
              onDismissSpotlight={dismissSpotlight}
              onToast={showToast}
            />
          ) : (
            <ListView
              onSelectExhibit={(ex) => setSelectedExhibit(ex)}
              onToast={showToast}
            />
          )}

          {/* Minimal Top Controls — NO bottom dock */}
          <header
            className={[
              'safe-top pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between px-3 sm:px-5',
              viewMode === 'dossier'
                ? 'bg-gradient-to-b from-[#090908] via-[#090908]/90 to-transparent pb-4'
                : '',
            ].join(' ')}
          >
            <div ref={menuRef} className="pointer-events-auto relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="ctrl-press inline-flex min-h-[36px] items-center rounded-[2px] border border-[rgba(244,239,230,0.22)] bg-[#0A0908]/95 px-3 py-1.5 font-mono text-[11px] font-medium tracking-[0.06em] text-[#F4EFE6]"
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
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setSelectedExhibit(null);
                        setStoryboard(null);
                        setContactOpen(false);
                        setPuzzleOpen(false);
                        playPaperRustle(soundEnabled);
                        setBioOpen(true);
                      }}
                      className="menu-item-hover flex w-full items-center justify-between px-3 py-2 text-left text-[#4ADE80]"
                    >
                      <span>Bio</span>
                    </button>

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
                        setBioOpen(false);
                        setPuzzleOpen(false);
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
                      <span>I Was Here</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setBioOpen(false);
                        setPuzzleOpen(false);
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

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setSelectedExhibit(null);
                        setStoryboard(null);
                        setBioOpen(false);
                        setContactOpen(false);
                        setPuzzleOpen(true);
                      }}
                      className="menu-item-hover flex w-full items-center justify-between px-3 py-2 text-left text-[#4ADE80]"
                    >
                      <span>Evidence Puzzle</span>
                      <span className="text-[9.5px] text-[#22C55E]/70">4×4</span>
                    </button>

                    <div className="my-1 border-t border-[rgba(74,222,128,0.22)]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setSelectedExhibit(null);
                        setStoryboard(null);
                        setBioOpen(false);
                        setPuzzleOpen(false);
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

            <div className="pointer-events-auto flex items-center gap-2">
              <span className="hidden rounded-[2px] border border-[rgba(244,239,230,0.12)] bg-[#0A0908]/90 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-[#C5BAA8] sm:inline-block">
                {IDENTITY.brand.toUpperCase()}
              </span>
              <button
                type="button"
                onClick={cycleAudioTrack}
                aria-label={`Audio track: ${trackLabel}. Tap to switch track.`}
                className="ctrl-press inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[rgba(244,239,230,0.18)] bg-[#0A0908]/95 px-2.5 py-1.5 font-mono text-[10px] text-[#C5BAA8]"
              >
                {audioTrack === 'off' ? (
                  <VolumeX className="h-3.5 w-3.5 shrink-0 text-[#8A8073]" strokeWidth={1.75} />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]" strokeWidth={1.75} />
                )}
                <span className={audioTrack === 'off' ? 'text-[#C5BAA8]' : 'text-[#4ADE80]'}>
                  [ {trackLabel} ]
                </span>
              </button>
            </div>
          </header>

          {selectedExhibit && (
            <AsciiTerminal
              exhibit={selectedExhibit}
              soundEnabled={soundEnabled}
              storyboardActive={storyboard !== null}
              onTypingChange={setIsTyping}
              onClose={dismissSpotlight}
              onOpenLightbox={(src, caption) => setLightbox({ src, caption })}
            />
          )}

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

          <BioTerminal
            open={bioOpen}
            soundEnabled={soundEnabled}
            onTypingChange={setIsTyping}
            onClose={() => setBioOpen(false)}
          />

          <EvidencePuzzle
            open={puzzleOpen}
            onClose={() => setPuzzleOpen(false)}
            onToast={showToast}
          />

          <ContactDrawer
            open={contactOpen}
            onClose={() => setContactOpen(false)}
          />

          <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
          <Toast message={toastMessage} />
        </div>

        {/* Pure black dark-room opening with interactive dangling pull-chain */}
        {!lit && (
          <PullChain
            lit={lit}
            onPull={toggleLight}
            variant="dark-room"
            reducedMotion={reducedMotion}
          />
        )}
      </div>
    </MotionConfig>
  );
}
