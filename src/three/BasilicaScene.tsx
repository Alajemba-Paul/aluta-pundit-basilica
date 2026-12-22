import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WINGS } from '../data/museumData';
import { useIsCoarsePointer, usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';
import { Basilica } from './Basilica';
import { CameraController, consumeOrbitDrag } from './CameraController';
import { DustMotes } from './DustMotes';
import { Exhibits } from './Exhibits';
import { LightingRig } from './LightingRig';

function QuietEnvironment() {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = new THREE.Scene();
    env.background = new THREE.Color('#141210');
    const add = (color: string, intensity: number, pos: [number, number, number]) => {
      const light = new THREE.PointLight(color, intensity, 40);
      light.position.set(...pos);
      env.add(light);
    };
    add('#F2DEC0', 22, [0, 9, -8]);
    add('#C9A87C', 10, [-8, 4, 4]);
    add('#8C7858', 8, [8, 3, -6]);
    const target = pmrem.fromScene(env, 0.06);
    scene.environment = target.texture;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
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
  const sceneReady = useMuseumStore((s) => s.sceneReady);
  const setSceneReady = useMuseumStore((s) => s.setSceneReady);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);

  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const dpr: [number, number] = isMobile
    ? [1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 1.5)]
    : [1, 2];

  const homeCam = WINGS[0].cameraPosition;

  return (
    <div ref={containerRef} className="absolute inset-0 h-full w-full overflow-hidden touch-none">
      {!sceneReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#0A0B0E]"
        />
      )}

      <Canvas
        frameloop={inView ? 'always' : 'demand'}
        dpr={dpr}
        shadows={!isMobile}
        camera={{
          fov: isMobile ? 58 : 48,
          near: 0.2,
          far: 90,
          position: homeCam,
        }}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
        }}
        onCreated={() => setSceneReady(true)}
        onPointerMissed={() => {
          if (consumeOrbitDrag()) return;
          selectExhibit(null);
        }}
      >
        <Suspense fallback={null}>
          <QuietEnvironment />
          <LightingRig isMobile={isMobile} />
          <Basilica isMobile={isMobile} />
          <Exhibits />
          {/* Dust motes strictly desktop-only and disabled under reduced motion */}
          {!isMobile && !reducedMotion && <DustMotes count={110} />}
          <CameraController />
        </Suspense>
      </Canvas>
    </div>
  );
}
