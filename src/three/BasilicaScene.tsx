import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useMuseumStore } from '../store/useMuseumStore';
import { Basilica } from './Basilica';
import { CameraController } from './CameraController';
import { DustMotes } from './DustMotes';
import { Exhibits } from './Exhibits';
import { LightingRig } from './LightingRig';

function useIsCoarsePointer() {
  const [isCoarse, setIsCoarse] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    setIsCoarse(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsCoarse(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isCoarse;
}

export function BasilicaScene() {
  const isMobile = useIsCoarsePointer();
  const theme = useMuseumStore((s) => s.theme);
  const setSceneReady = useMuseumStore((s) => s.setSceneReady);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);

  const dpr: [number, number] = isMobile
    ? [1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 1.5)]
    : [1, 2];

  return (
    <div className="absolute inset-0 h-full w-full">
      <Canvas
        dpr={dpr}
        shadows={!isMobile}
        camera={{ fov: isMobile ? 60 : 50, near: 0.2, far: 90, position: [0, 3.6, 13.8] }}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
          toneMappingExposure: 1.05,
        }}
        onCreated={() => {
          setSceneReady(true);
        }}
        onPointerMissed={() => {
          selectExhibit(null);
        }}
      >
        <Suspense fallback={null}>
          <LightingRig isMobile={isMobile} />
          <Basilica isMobile={isMobile} />
          <Exhibits />
          <DustMotes count={isMobile ? 90 : 180} />
          <CameraController />
          {theme === 'candlelit-dark' && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                luminanceThreshold={1.0}
                intensity={isMobile ? 0.35 : 0.45}
              />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
