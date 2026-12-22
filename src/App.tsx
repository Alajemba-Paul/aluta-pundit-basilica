import { useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ExhibitDrawer } from './components/ExhibitDrawer';
import { GuestbookModal } from './components/GuestbookModal';
import { HUD } from './components/HUD';
import { Index2DView } from './components/Index2DView';
import { Lightbox } from './components/Lightbox';
import { Loader } from './components/Loader';
import { Minimap } from './components/Minimap';
import { Toast } from './components/Toast';
import { useMuseumStore } from './store/useMuseumStore';
import { BasilicaScene } from './three/BasilicaScene';

export function App() {
  const theme = useMuseumStore((s) => s.theme);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const loadGuestbook = useMuseumStore((s) => s.loadGuestbook);

  useEffect(() => {
    void loadGuestbook();
  }, [loadGuestbook]);

  useEffect(() => {
    const root = document.documentElement;
    const meta = document.getElementById('theme-color-meta');
    if (theme === 'candlelit-dark') {
      root.classList.add('dark');
      meta?.setAttribute('content', '#0B0908');
    } else {
      root.classList.remove('dark');
      meta?.setAttribute('content', '#F4EEE3');
    }
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-[100dvh] w-full overflow-hidden">
        <BasilicaScene />
        <AnimatePresence>{viewMode === '2d' && <Index2DView />}</AnimatePresence>
        <HUD />
        <Minimap />
        <ExhibitDrawer />
        <GuestbookModal />
        <Lightbox />
        <Toast />
        <Loader />
      </div>
    </MotionConfig>
  );
}

export default App;
