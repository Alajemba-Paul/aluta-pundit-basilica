import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useMuseumStore } from '../store/useMuseumStore';

interface LightingRigProps {
  isMobile: boolean;
}

const DAY_BG = new THREE.Color('#EFE4CE');
const NIGHT_BG = new THREE.Color('#0B0E15');
const DAY_FOG = new THREE.Color('#EFE2C6');
const NIGHT_FOG = new THREE.Color('#0D121D');

const DAY_AMB = new THREE.Color('#FFF3DA');
const NIGHT_AMB = new THREE.Color('#2B3654');
const DAY_SUN = new THREE.Color('#FFD996');
const NIGHT_SUN = new THREE.Color('#6C82B5');

export function LightingRig({ isMobile }: LightingRigProps) {
  const { scene } = useThree();
  const theme = useMuseumStore((s) => s.theme);

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const chandelierLightRef = useRef<THREE.PointLight>(null);
  const northLightRef = useRef<THREE.PointLight>(null);
  const eastLightRef = useRef<THREE.PointLight>(null);
  const westLightRef = useRef<THREE.PointLight>(null);
  const beamGroupRef = useRef<THREE.Group>(null);

  const beamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#FFE09E',
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  // Shafts of light streaming from clerestory windows
  const sunbeams = useMemo(
    () => [
      { pos: [-2.4, 9.2, -1.6] as [number, number, number], rot: [0.16, 0, -0.26] as [number, number, number], rTop: 0.65, rBot: 3.1 },
      { pos: [1.8, 9.4, -2.2] as [number, number, number], rot: [0.18, 0.2, 0.22] as [number, number, number], rTop: 0.55, rBot: 2.8 },
      { pos: [0.0, 9.0, 2.2] as [number, number, number], rot: [-0.14, 0, 0.08] as [number, number, number], rTop: 0.7, rBot: 3.2 },
    ],
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta * 2.8, 1);
    const isDark = theme === 'candlelit-dark';

    // Smoothly lerp background and fog
    if (!(scene.background instanceof THREE.Color)) {
      scene.background = DAY_BG.clone();
    }
    scene.background.lerp(isDark ? NIGHT_BG : DAY_BG, dt);

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(isDark ? NIGHT_FOG : DAY_FOG, dt);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, isDark ? 0.025 : 0.017, dt);
    }

    if (ambientRef.current) {
      ambientRef.current.color.lerp(isDark ? NIGHT_AMB : DAY_AMB, dt);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        isDark ? 0.55 : 0.95,
        dt,
      );
    }

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        isDark ? 0.35 : 0.85,
        dt,
      );
    }

    if (sunRef.current) {
      sunRef.current.color.lerp(isDark ? NIGHT_SUN : DAY_SUN, dt);
      sunRef.current.intensity = THREE.MathUtils.lerp(
        sunRef.current.intensity,
        isDark ? 0.5 : 2.15,
        dt,
      );
    }

    if (chandelierLightRef.current) {
      chandelierLightRef.current.intensity = THREE.MathUtils.lerp(
        chandelierLightRef.current.intensity,
        isDark ? 42 : 16,
        dt,
      );
    }

    if (northLightRef.current) {
      northLightRef.current.intensity = THREE.MathUtils.lerp(
        northLightRef.current.intensity,
        isDark ? 24 : 10,
        dt,
      );
    }

    if (eastLightRef.current) {
      eastLightRef.current.intensity = THREE.MathUtils.lerp(
        eastLightRef.current.intensity,
        isDark ? 18 : 8,
        dt,
      );
    }

    if (westLightRef.current) {
      westLightRef.current.intensity = THREE.MathUtils.lerp(
        westLightRef.current.intensity,
        isDark ? 18 : 8,
        dt,
      );
    }

    // Additive dome sunbeams fade gently in night mode to warm candlelight haze
    beamMat.opacity = THREE.MathUtils.lerp(beamMat.opacity, isDark ? 0.025 : 0.075, dt);
    beamMat.color.lerp(isDark ? new THREE.Color('#FFB85A') : new THREE.Color('#FFE09E'), dt);
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#EFE2C6', 0.017]} />
      <ambientLight ref={ambientRef} color="#FFF3DA" intensity={0.95} />
      <hemisphereLight
        ref={hemiRef}
        args={['#FFF1D0', '#7E6542', 0.85]}
      />
      <directionalLight
        ref={sunRef}
        position={[10, 20, 8]}
        intensity={2.15}
        color="#FFD996"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />

      {/* Warm central oil-lamp chandelier illumination */}
      <pointLight
        ref={chandelierLightRef}
        position={[0, 6.2, 0]}
        color="#FFBE63"
        intensity={16}
        distance={28}
        decay={2}
      />

      {/* Accent wing pools */}
      <pointLight
        ref={northLightRef}
        position={[0, 4.5, -13.5]}
        color="#FFD27D"
        intensity={10}
        distance={20}
        decay={2}
      />
      <pointLight
        ref={eastLightRef}
        position={[13.2, 4.2, 0]}
        color="#FFC978"
        intensity={8}
        distance={18}
        decay={2}
      />
      <pointLight
        ref={westLightRef}
        position={[-13.2, 4.2, 0]}
        color="#FFC978"
        intensity={8}
        distance={18}
        decay={2}
      />

      {/* Zero-cost additive dome sunbeams */}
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
