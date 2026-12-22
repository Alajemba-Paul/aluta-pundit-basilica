import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';

interface LightingRigProps {
  isMobile: boolean;
}

const DARK_BG = new THREE.Color('#0B0908');
const LIGHT_BG = new THREE.Color('#EAE1D1');
const DARK_FOG = new THREE.Color('#0B0908');
const LIGHT_FOG = new THREE.Color('#E8DEC8');

const DARK_AMB = new THREE.Color('#342B22');
const LIGHT_AMB = new THREE.Color('#FFF4DF');
const DARK_SUN = new THREE.Color('#7887A8');
const LIGHT_SUN = new THREE.Color('#FFD996');

export function LightingRig({ isMobile }: LightingRigProps) {
  const { scene } = useThree();
  const theme = useMuseumStore((s) => s.theme);
  const reducedMotion = usePrefersReducedMotion();

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const chandelierLightRef = useRef<THREE.PointLight>(null);
  const northLightRef = useRef<THREE.PointLight>(null);
  const eastLightRef = useRef<THREE.PointLight>(null);
  const westLightRef = useRef<THREE.PointLight>(null);
  const southLightRef = useRef<THREE.PointLight>(null);
  const beamGroupRef = useRef<THREE.Group>(null);

  const beamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#FFB85C',
        transparent: true,
        opacity: 0.032,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const sunbeams = useMemo(
    () => [
      { pos: [-2.4, 9.2, -1.6] as [number, number, number], rot: [0.16, 0, -0.26] as [number, number, number], rTop: 0.6, rBot: 3.0 },
      { pos: [1.8, 9.4, -2.2] as [number, number, number], rot: [0.18, 0.2, 0.22] as [number, number, number], rTop: 0.55, rBot: 2.7 },
      { pos: [0.0, 9.0, 2.2] as [number, number, number], rot: [-0.14, 0, 0.08] as [number, number, number], rTop: 0.68, rBot: 3.1 },
    ],
    [],
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta * 2.8, 1);
    const t = clock.getElapsedTime();
    const isDark = theme === 'candlelit-dark';

    // Subtle 4D organic candle flicker & slow clerestory sunbeam drift (frozen on reduced motion)
    const entryRamp = reducedMotion ? 1 : Math.min(1, Math.max(0.18, t / 2.2));
    const flicker = reducedMotion
      ? 1
      : 1 + Math.sin(t * 5.2) * 0.04 + Math.sin(t * 11.7) * 0.025;
    if (beamGroupRef.current && !reducedMotion) {
      beamGroupRef.current.rotation.y = Math.sin(t * 0.08) * 0.14;
    }

    if (!(scene.background instanceof THREE.Color)) {
      scene.background = DARK_BG.clone();
    }
    scene.background.lerp(isDark ? DARK_BG : LIGHT_BG, dt);

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(isDark ? DARK_FOG : LIGHT_FOG, dt);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, isDark ? 0.024 : 0.016, dt);
    }

    if (ambientRef.current) {
      ambientRef.current.color.lerp(isDark ? DARK_AMB : LIGHT_AMB, dt);
      ambientRef.current.intensity = THREE.MathUtils.lerp(ambientRef.current.intensity, isDark ? 0.65 : 0.95, dt);
    }

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(hemiRef.current.intensity, isDark ? 0.42 : 0.85, dt);
    }

    if (sunRef.current) {
      sunRef.current.color.lerp(isDark ? DARK_SUN : LIGHT_SUN, dt);
      sunRef.current.intensity = THREE.MathUtils.lerp(sunRef.current.intensity, isDark ? 0.55 : 2.1, dt);
    }

    if (chandelierLightRef.current) {
      chandelierLightRef.current.intensity = THREE.MathUtils.lerp(
        chandelierLightRef.current.intensity,
        (isDark ? 48 : 16) * flicker * entryRamp,
        dt,
      );
    }

    if (northLightRef.current) {
      northLightRef.current.intensity = THREE.MathUtils.lerp(northLightRef.current.intensity, (isDark ? 24 : 10) * flicker, dt);
    }
    if (eastLightRef.current) {
      eastLightRef.current.intensity = THREE.MathUtils.lerp(eastLightRef.current.intensity, isDark ? 18 : 8, dt);
    }
    if (westLightRef.current) {
      westLightRef.current.intensity = THREE.MathUtils.lerp(westLightRef.current.intensity, isDark ? 18 : 8, dt);
    }
    if (southLightRef.current) {
      southLightRef.current.intensity = THREE.MathUtils.lerp(southLightRef.current.intensity, isDark ? 20 : 9, dt);
    }

    beamMat.opacity = THREE.MathUtils.lerp(beamMat.opacity, (isDark ? 0.032 : 0.072) * entryRamp, dt);
    beamMat.color.lerp(isDark ? new THREE.Color('#FFB85C') : new THREE.Color('#FFE09E'), dt);
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#0B0908', 0.024]} />
      <ambientLight ref={ambientRef} color="#342B22" intensity={0.65} />
      <hemisphereLight ref={hemiRef} args={['#FFE8C2', '#5A462E', 0.42]} />
      <directionalLight
        ref={sunRef}
        position={[10, 20, 8]}
        intensity={0.55}
        color="#7887A8"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />

      <pointLight ref={chandelierLightRef} position={[0, 6.2, 0]} color="#FFBA5A" intensity={48} distance={30} decay={2} />
      <pointLight ref={northLightRef} position={[0, 4.5, -13.5]} color="#FFD27D" intensity={24} distance={20} decay={2} />
      <pointLight ref={eastLightRef} position={[13.2, 4.2, 0]} color="#FFC978" intensity={18} distance={18} decay={2} />
      <pointLight ref={westLightRef} position={[-13.2, 4.2, 0]} color="#FFC978" intensity={18} distance={18} decay={2} />
      <pointLight ref={southLightRef} position={[0, 4.2, 13.5]} color="#FFC978" intensity={20} distance={20} decay={2} />

      <group ref={beamGroupRef}>
        {sunbeams.map((b, idx) => (
          <mesh key={idx} position={b.pos} rotation={b.rot} material={beamMat}>
            <cylinderGeometry args={[b.rTop, b.rBot, 16, 20, 1, true]} />
          </mesh>
        ))}
      </group>
    </>
  );
}
