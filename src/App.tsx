import { useEffect } from 'react';
import { ExhibitDrawer } from './components/ExhibitDrawer';
import { GuestbookModal } from './components/GuestbookModal';
import { HUD } from './components/HUD';
import { Lightbox } from './components/Lightbox';
import { Minimap } from './components/Minimap';
import { Toast } from './components/Toast';
import { useMuseumStore } from './store/useMuseumStore';
import { BasilicaScene } from './three/BasilicaScene';

export function App() {
  const loadGuestbook = useMuseumStore((s) => s.loadGuestbook);

  useEffect(() => {
    void loadGuestbook();
  }, [loadGuestbook]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#0A0B0E]">
      <BasilicaScene />
      <HUD />
      <Minimap />
      <ExhibitDrawer />
      <GuestbookModal />
      <Lightbox />
      <Toast />
    </div>
  );
}

export default App;
