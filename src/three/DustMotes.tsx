import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useMuseumStore } from '../store/useMuseumStore';

interface DustMotesProps {
  count?: number;
}

export function DustMotes({ count = 180 }: DustMotesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.PointsMaterial>(null);
  const theme = useMuseumStore((s) => s.theme);

  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Distribute inside the soaring central dome and transepts
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 13.5;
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
    const t = clock.getElapsedTime();
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + speeds[i] * delta * 0.6;
      if (y > 15.5) y = 0.8;
      const x = attr.getX(i) + Math.sin(t * 0.35 + phases[i]) * 0.0025;
      attr.setXY(i, x, y);
    }
    attr.needsUpdate = true;

    const targetOpacity = theme === 'golden-hour' ? 0.62 : 0.78;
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
        color={theme === 'golden-hour' ? '#F5D67B' : '#FFD479'}
        size={0.09}
        sizeAttenuation
        transparent
        opacity={0.62}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
