import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useIsCoarsePointer, usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';
import { Basilica } from './Basilica';
import { CameraController, consumeOrbitDrag } from './CameraController';
import { DustMotes } from './DustMotes';
import { Exhibits } from './Exhibits';
import { LightingRig } from './LightingRig';

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = new THREE.Scene();
    env.background = new THREE.Color('#1A140F');
    const add = (color: string, intensity: number, pos: [number, number, number]) => {
      const light = new THREE.PointLight(color, intensity, 40);
      light.position.set(...pos);
      env.add(light);
    };
    add('#FFE0A8', 40, [0, 8, 2]);
    add('#C9864A', 18, [-6, 3, 4]);
    add('#8E6A3A', 12, [6, 2, -4]);
    const target = pmrem.fromScene(env, 0.04);
    scene.environment = target.texture;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    return () => {
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

export function BasilicaScene() {
  const isMobile = useIsCoarsePointer();
  const reducedMotion = usePrefersReducedMotion();
  const theme = useMuseumStore((s) => s.theme);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const sceneReady = useMuseumStore((s) => s.sceneReady);
  const setSceneReady = useMuseumStore((s) => s.setSceneReady);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const selectedExhibit = useMuseumStore((s) => s.selectedExhibit);
  const guestbookOpen = useMuseumStore((s) => s.guestbookOpen);

  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const dpr: [number, number] = isMobile
    ? [1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 1.5)]
    : [1, 2];

  const isDrawerOpen = Boolean(selectedExhibit || guestbookOpen);
  const shouldRenderLoop = inView && viewMode === '3d';
  const showDesktopBloom = !isMobile && !reducedMotion && theme === 'candlelit-dark';

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 h-full w-full overflow-hidden touch-none transition-[filter] duration-500 ease-out-strong"
      style={{
        filter: isDrawerOpen ? 'brightness(0.68) saturate(0.76)' : 'none',
      }}
    >
      {/* Progressive enhancement: sacred mosaic gradient + chandelier silhouette while WebGL resolves */}
      {!sceneReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-start pt-16"
          style={{
            background:
              theme === 'candlelit-dark'
                ? 'radial-gradient(ellipse at 50% 18%, rgba(212,175,55,0.16) 0%, rgba(11,9,8,0.96) 58%, #0B0908 100%)'
                : 'radial-gradient(ellipse at 50% 18%, rgba(212,175,55,0.22) 0%, #EFE6D6 62%, #E2D5BF 100%)',
          }}
        >
          <svg width="200" height="120" viewBox="0 0 200 120" fill="none" className="opacity-35">
            <line x1="100" y1="0" x2="100" y2="54" stroke="#D4AF37" strokeWidth="1.2" />
            <line x1="100" y1="30" x2="48" y2="74" stroke="#D4AF37" strokeWidth="0.8" />
            <line x1="100" y1="30" x2="152" y2="74" stroke="#D4AF37" strokeWidth="0.8" />
            <ellipse cx="100" cy="76" rx="54" ry="12" stroke="#D4AF37" strokeWidth="1.6" />
            <ellipse cx="100" cy="66" rx="28" ry="6" stroke="#D4AF37" strokeWidth="1.1" />
          </svg>
        </div>
      )}

      <Canvas
        frameloop={shouldRenderLoop ? 'always' : 'demand'}
        dpr={dpr}
        shadows={!isMobile}
        camera={{
          fov: isMobile ? 60 : 50,
          near: 0.2,
          far: 90,
          position: [0, reducedMotion ? 3.7 : 1.7, reducedMotion ? 13.6 : 15.8],
        }}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
          toneMappingExposure: 1.05,
        }}
        onCreated={() => {
          setSceneReady(true);
        }}
        onPointerMissed={() => {
          if (consumeOrbitDrag()) return;
          selectExhibit(null);
        }}
      >
        <Suspense fallback={null}>
          <StudioEnvironment />
          <LightingRig isMobile={isMobile} />
          <Basilica isMobile={isMobile} />
          <Exhibits />
          <DustMotes count={isMobile ? 84 : 180} />
          <CameraController />
          {showDesktopBloom && (
            <EffectComposer multisampling={0}>
              <Bloom mipmapBlur luminanceThreshold={1.08} intensity={0.28} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
