import { useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ExhibitDrawer } from './components/ExhibitDrawer';
import { HUD } from './components/HUD';
import { Index2DView } from './components/Index2DView';
import { Lightbox } from './components/Lightbox';
import { Loader } from './components/Loader';
import { Toast } from './components/Toast';
import { useMuseumStore } from './store/useMuseumStore';
import { BasilicaScene } from './three/BasilicaScene';

export function App() {
  const theme = useMuseumStore((s) => s.theme);
  const viewMode = useMuseumStore((s) => s.viewMode);

  useEffect(() => {
    const root = document.documentElement;
    const meta = document.getElementById('theme-color-meta');
    if (theme === 'candlelit-dark') {
      root.classList.add('dark');
      meta?.setAttribute('content', '#0E1117');
    } else {
      root.classList.remove('dark');
      meta?.setAttribute('content', '#F5EFE2');
    }
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-[100dvh] w-full overflow-hidden">
        {/* 3D WebGL Basilica (always mounted or smoothly hidden behind 2D view) */}
        <BasilicaScene />

        {/* Instant 2D Index / Gallery View */}
        <AnimatePresence>{viewMode === '2d' && <Index2DView />}</AnimatePresence>

        {/* Persistent HUD, Hero Plaque, Contact Altar & Bottom Dock */}
        <HUD />

        {/* Exhibit Inspection Drawer / Mobile Bottom Sheet */}
        <ExhibitDrawer />

        {/* Click-to-zoom Image Lightbox */}
        <Lightbox />

        {/* Copy / Action Toast */}
        <Toast />

        {/* Animated Byzantine Arch SVG Preloader */}
        <Loader />
      </div>
    </MotionConfig>
  );
}

export default App;
