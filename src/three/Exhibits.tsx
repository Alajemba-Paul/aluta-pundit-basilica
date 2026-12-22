import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { EXHIBITS, type Exhibit } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

const ACCENT_HEX: Record<NonNullable<Exhibit['accent']>, string> = {
  gold: '#F0D060',
  porphyry: '#C9654B',
  emerald: '#4FC38E',
  sapphire: '#6FA3FF',
};

function ExhibitPedestal({ exhibit }: { exhibit: Exhibit }) {
  const relicRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const selectedId = useMuseumStore((s) => s.selectedExhibit?.id);
  const activeWing = useMuseumStore((s) => s.activeWing);
  const theme = useMuseumStore((s) => s.theme);

  const isSelected = selectedId === exhibit.id;
  const isWingFocused = activeWing === exhibit.wing;
  const isDark = theme === 'candlelit-dark';
  const accent = ACCENT_HEX[exhibit.accent ?? 'gold'];

  const phase = useMemo(
    () => exhibit.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) * 0.17,
    [exhibit.id],
  );

  useFrame(({ clock }, delta) => {
    if (!relicRef.current) return;
    const t = clock.getElapsedTime();
    relicRef.current.position.y = 2.05 + Math.sin(t * 1.4 + phase) * 0.1;
    relicRef.current.rotation.y += delta * (hovered || isSelected ? 1.4 : 0.42);
    const targetScale = hovered || isSelected ? 1.18 : 1.0;
    relicRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      delta * 8,
    );
  });

  const handleOpen = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    selectExhibit(exhibit);
  };

  return (
    <group
      position={exhibit.pedestalPosition}
      onClick={handleOpen}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
        <circleGeometry args={[1.08, 24]} />
        <meshBasicMaterial
          color="#000000"
          transparent
          opacity={isDark ? 0.48 : 0.18}
          depthWrite={false}
        />
      </mesh>

      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[1.22, 0.24, 1.22]} />
        <meshStandardMaterial color={isDark ? '#1D1712' : '#D4C6B0'} roughness={0.5} />
      </mesh>

      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[0.88, 1.1, 0.88]} />
        <meshStandardMaterial color={isDark ? '#14100C' : '#EDE4D4'} roughness={0.38} />
      </mesh>

      <mesh position={[0, 1.38, 0]}>
        <boxGeometry args={[1.02, 0.12, 1.02]} />
        <meshStandardMaterial
          color="#D4AF37"
          metalness={0.88}
          roughness={0.22}
          emissive={hovered || isSelected ? accent : '#7A5B14'}
          emissiveIntensity={hovered || isSelected ? 0.9 : isDark ? 0.28 : 0.06}
        />
      </mesh>

      <mesh position={[0, 1.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.025, 8, 24]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={isDark ? 1.9 : 0.5}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={relicRef} position={[0, 2.05, 0]}>
        {exhibit.wing === 'projects' && <octahedronGeometry args={[0.36, 0]} />}
        {exhibit.wing === 'leadership' && <dodecahedronGeometry args={[0.34, 0]} />}
        {exhibit.wing === 'media' && <icosahedronGeometry args={[0.33, 0]} />}
        {exhibit.wing === 'achievements' && <torusKnotGeometry args={[0.24, 0.075, 48, 8]} />}
        <meshStandardMaterial
          color={accent}
          metalness={0.85}
          roughness={0.18}
          emissive={accent}
          emissiveIntensity={isDark ? (hovered || isSelected ? 1.55 : 0.72) : hovered || isSelected ? 0.48 : 0.14}
          toneMapped={false}
        />
      </mesh>

      {(isWingFocused || hovered || isSelected) && (
        <Html position={[0, 2.75, 0]} center distanceFactor={15} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              selectExhibit(exhibit);
            }}
            className="whitespace-nowrap rounded-full border border-[#D4AF37]/45 bg-[#15120F]/90 px-3 py-1 text-[11px] font-medium tracking-wide text-[#F5EFE6] shadow-lg backdrop-blur-md transition-transform active:scale-95"
          >
            {exhibit.title}
          </button>
        </Html>
      )}
    </group>
  );
}

export function Exhibits() {
  return (
    <group>
      {EXHIBITS.map((exhibit) => (
        <ExhibitPedestal key={exhibit.id} exhibit={exhibit} />
      ))}
    </group>
  );
}
