import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';

interface DustMotesProps {
  count?: number;
}

export function DustMotes({ count = 180 }: DustMotesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.PointsMaterial>(null);
  const theme = useMuseumStore((s) => s.theme);
  const firstPointerImpulse = useMuseumStore((s) => s.firstPointerImpulse);
  const reducedMotion = usePrefersReducedMotion();

  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 14.0;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = 0.8 + Math.random() * 14.5;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
      spd[i] = 0.08 + Math.random() * 0.22;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: ph };
  }, [count]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  useFrame(({ clock }, delta) => {
    if (!pointsRef.current || !materialRef.current) return;
    if (!reducedMotion) {
      const t = clock.getElapsedTime();
      const attr = geometry.getAttribute('position') as THREE.BufferAttribute;

      // Ambient reaction: motes drift subtly toward first pointer movement for ~2s
      let impulseX = 0;
      let impulseY = 0;
      if (firstPointerImpulse) {
        const elapsed = (performance.now() - firstPointerImpulse.timestamp) * 0.001;
        if (elapsed < 2.0) {
          const decay = 1 - elapsed / 2.0;
          impulseX = firstPointerImpulse.x * 0.012 * decay;
          impulseY = firstPointerImpulse.y * 0.008 * decay;
        }
      }

      for (let i = 0; i < count; i++) {
        let y = attr.getY(i) + speeds[i] * delta * 0.6 + impulseY;
        if (y > 15.5) y = 0.8;
        if (y < 0.6) y = 14.5;
        const x = attr.getX(i) + Math.sin(t * 0.35 + phases[i]) * 0.0025 + impulseX;
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }

    const targetOpacity = theme === 'candlelit-dark' ? 0.78 : 0.56;
    materialRef.current.opacity = THREE.MathUtils.lerp(
      materialRef.current.opacity,
      targetOpacity,
      delta * 3,
    );
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        ref={materialRef}
        color={theme === 'candlelit-dark' ? '#FFD479' : '#E8C568'}
        size={0.09}
        sizeAttenuation
        transparent
        opacity={0.78}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
