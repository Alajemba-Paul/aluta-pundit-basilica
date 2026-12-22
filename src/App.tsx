import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { LayoutGrid, List } from 'lucide-react';
import {
  IDENTITY,
  NAV_ITEMS,
  type BoardClusterId,
  type Exhibit,
  type WingId,
} from './data/museumData';
import { ContactDrawer } from './components/ContactDrawer';
import { ExhibitDrawer } from './components/ExhibitDrawer';
import { Lightbox } from './components/Lightbox';
import { ListView } from './components/ListView';
import { PinboardCanvas } from './components/PinboardCanvas';
import { Toast } from './components/Toast';

export default function App() {
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [activeNav, setActiveNav] = useState<WingId>('home');
  const [focusCluster, setFocusCluster] = useState<BoardClusterId>('home');
  const [focusNonce, setFocusNonce] = useState(0);

  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; caption?: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleNavClick = (id: WingId) => {
    setActiveNav(id);
    if (id === 'contact') {
      if (viewMode === 'list') {
        document.getElementById('list-contact')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        setSelectedExhibit(null);
        setContactOpen(true);
      }
      return;
    }

    setContactOpen(false);
    if (viewMode === 'list') {
      document.getElementById(`list-${id}`)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setFocusCluster(id);
    setFocusNonce((n) => n + 1);
  };

  const handleSeeWork = () => {
    handleNavClick('projects');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-[100dvh] w-full overflow-hidden bg-[#0A0B0E] text-[#F4F1EC]">
        {/* Minimal Top Header */}
        <header className="safe-top pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-3 sm:px-5">
          <div className="pin-card pointer-events-auto flex h-9 items-center gap-2 px-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
            <span className="font-display text-[12px] font-semibold tracking-[0.06em] text-[#F4F1EC]">
              {IDENTITY.brand}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setContactOpen(false);
              setViewMode((m) => (m === 'board' ? 'list' : 'board'));
            }}
            className="pin-card ctrl-press ctrl-hover pointer-events-auto inline-flex h-9 items-center gap-1.5 px-3 text-[12px] font-medium text-[#F4F1EC]"
          >
            {viewMode === 'board' ? (
              <>
                <List className="h-3.5 w-3.5 text-[#9C9A95]" strokeWidth={1.75} />
                <span>List View</span>
              </>
            ) : (
              <>
                <LayoutGrid className="h-3.5 w-3.5 text-[#9C9A95]" strokeWidth={1.75} />
                <span>Board View</span>
              </>
            )}
          </button>
        </header>

        {/* Main View: Obsidian Pinboard or Single-Column Editorial List */}
        {viewMode === 'board' ? (
          <PinboardCanvas
            focusCluster={focusCluster}
            focusNonce={focusNonce}
            selectedExhibitId={selectedExhibit?.id ?? null}
            onSelectExhibit={(ex) => {
              setContactOpen(false);
              setSelectedExhibit(ex);
            }}
            onSeeWork={handleSeeWork}
            onToast={showToast}
          />
        ) : (
          <ListView
            onSelectExhibit={(ex) => {
              setContactOpen(false);
              setSelectedExhibit(ex);
            }}
            onToast={showToast}
          />
        )}

        {/* Bottom Floating Dock with Framer Motion layoutId active indicator */}
        <nav
          aria-label="Primary navigation"
          className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-1.5 sm:px-3"
        >
          <div className="dock-bar no-scrollbar pointer-events-auto flex max-w-full items-center gap-0 overflow-x-auto p-1 sm:gap-0.5">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={[
                    'ctrl-press relative shrink-0 rounded-full px-1.5 py-1.5 text-[9.5px] font-medium tracking-[-0.01em] sm:px-3 sm:text-[11.5px] sm:tracking-normal',
                    active ? 'text-[#0A0B0E]' : 'text-[#9C9A95]',
                  ].join(' ')}
                >
                  {active && (
                    <motion.span
                      layoutId="dock-active-pill"
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-full bg-[#D4AF37]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.dockLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <ExhibitDrawer
          exhibit={selectedExhibit}
          onClose={() => setSelectedExhibit(null)}
          onOpenLightbox={(src, caption) => setLightbox({ src, caption })}
        />

        <ContactDrawer
          open={contactOpen}
          onClose={() => setContactOpen(false)}
          onToast={showToast}
        />

        <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
        <Toast message={toastMessage} />
      </div>
    </MotionConfig>
  );
}
