import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { EXHIBITS, type Exhibit } from '../data/museumData';
import { consumeOrbitDrag } from './CameraController';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';

const ACCENT_HEX: Record<NonNullable<Exhibit['accent']>, string> = {
  gold: '#D4AF37',
  porphyry: '#C9654B',
  emerald: '#4FC38E',
  sapphire: '#6FA3FF',
};

/** Compact, wrapped Byzantine museum plaque label — zero horizontal overflow on 390px screens */
function compactPlaqueLabel(title: string): string {
  return title
    .replace('Injective Ambassador & Ecosystem Contributor', 'Injective · MyQuantAI')
    .replace('Injective Ambassador & MyQuantAI', 'Injective · MyQuantAI')
    .replace("Boys' Brigade Nigeria (Officer & Community Service)", "Boys' Brigade (Lt.)")
    .replace('Rotaract Club of FUTO (Community Service)', 'Rotaract Club FUTO')
    .replace('FUTO Society of Students Journalists (FSSJ / NUJ)', 'FSSJ / NUJ')
    .replace('2019/2020 Nigerian Olympiad in Informatics', 'Informatics Olympiad')
    .replace('2017/18 Nigeria Spelling Bee (Abia State Qualifier)', 'Nigeria Spelling Bee')
    .replace('26th FUTO SUG Executive Council', '26th SUG Executive')
    .replace('25th FUTO SUG Assembly (SRC)', '25th SUG Assembly')
    .replace('CollegeXYZ Research Competition (2026)', 'CollegeXYZ Research')
    .replace('South East Blockchain & Games Week', 'SE Blockchain Week')
    .replace('South East Zonal Chairman', 'SE Zonal Chair')
    .replace('FUTO Athletics & Mind Sports', 'Athletics & Games')
    .replace('Academic Thesis (FUTO)', 'FUTO Thesis');
}

function MuseumPlinth({ exhibit }: { exhibit: Exhibit }) {
  const frameRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const reducedMotion = usePrefersReducedMotion();
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const selectedId = useMuseumStore((s) => s.selectedExhibit?.id);
  const activeWing = useMuseumStore((s) => s.activeWing);
  const theme = useMuseumStore((s) => s.theme);

  const isSelected = selectedId === exhibit.id;
  const isWingFocused = activeWing === exhibit.wing;
  const isDark = theme === 'candlelit-dark';
  const accent = ACCENT_HEX[exhibit.accent ?? 'gold'];

  const phase = useMemo(
    () => exhibit.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) * 0.21,
    [exhibit.id],
  );

  // Clean wireframe-edged architectural artifact frame (replaces bare polygons)
  const boxEdges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.56, 0.56, 0.56)),
    [],
  );
  const innerEdges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.32, 0.32, 0.32)),
    [],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (frameRef.current) {
      if (!reducedMotion) {
        frameRef.current.position.y = 2.02 + Math.sin(t * 1.15 + phase) * 0.055;
        frameRef.current.rotation.y += delta * (hovered || isSelected ? 0.95 : 0.28);
        frameRef.current.rotation.x = Math.sin(t * 0.55 + phase) * 0.14;
      }
      const targetScale = hovered || isSelected ? 1.12 : 1.0;
      frameRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        delta * 8,
      );
    }
    if (scanRingRef.current && !reducedMotion) {
      const sweep = ((t * 0.55 + phase) % 1) * 0.72 - 0.36;
      scanRingRef.current.position.y = 2.02 + sweep;
    }
  });

  const handleOpen = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (consumeOrbitDrag()) return;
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
      {/* Subtle grounded contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
        <circleGeometry args={[1.05, 24]} />
        <meshBasicMaterial
          color="#000000"
          transparent
          opacity={isDark ? 0.5 : 0.18}
          depthWrite={false}
        />
      </mesh>

      {/* Stepped stone plinth base */}
      <mesh position={[0, 0.11, 0]}>
        <boxGeometry args={[1.24, 0.22, 1.24]} />
        <meshStandardMaterial color={isDark ? '#1D1712' : '#D4C6B0'} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[1.04, 0.08, 1.04]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.24} />
      </mesh>

      {/* Monolith shaft */}
      <mesh position={[0, 0.84, 0]}>
        <boxGeometry args={[0.9, 1.12, 0.9]} />
        <meshStandardMaterial color={isDark ? '#15120F' : '#EDE4D4'} roughness={0.38} />
      </mesh>

      {/* Recessed gold top trim */}
      <mesh position={[0, 1.44, 0]}>
        <boxGeometry args={[1.02, 0.08, 1.02]} />
        <meshStandardMaterial
          color="#D4AF37"
          metalness={0.9}
          roughness={0.2}
          emissive={hovered || isSelected ? accent : '#6E5212'}
          emissiveIntensity={hovered || isSelected ? 0.85 : isDark ? 0.22 : 0.05}
        />
      </mesh>

      {/* Subtle glass museum vitrine enclosure */}
      <mesh position={[0, 2.02, 0]}>
        <boxGeometry args={[0.92, 1.08, 0.92]} />
        <meshStandardMaterial
          color={isDark ? '#F5EFE6' : '#1B140E'}
          transparent
          opacity={isDark ? 0.05 : 0.04}
          roughness={0.08}
          metalness={0.2}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle museum spotlight cone descending onto artifact */}
      <mesh position={[0, 3.3, 0]}>
        <cylinderGeometry args={[0.14, 0.72, 2.6, 16, 1, true]} />
        <meshBasicMaterial
          color="#FFE2A3"
          transparent
          opacity={hovered || isSelected ? 0.085 : isDark ? 0.04 : 0.025}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 4D Wireframe architectural hologram artifact (nested gold/parchment crease edges) */}
      <group ref={frameRef} position={[0, 2.02, 0]}>
        <lineSegments geometry={boxEdges}>
          <lineBasicMaterial
            color={isDark ? '#F5EFE6' : '#1B140E'}
            transparent
            opacity={hovered || isSelected ? 0.95 : 0.65}
          />
        </lineSegments>
        <lineSegments geometry={innerEdges} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
          <lineBasicMaterial
            color={accent}
            transparent
            opacity={hovered || isSelected ? 1 : 0.85}
          />
        </lineSegments>
      </group>

      {/* Continuous sweeping 4D gold scan band */}
      <mesh ref={scanRingRef} position={[0, 2.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.31, 0.34, 4]} />
        <meshBasicMaterial
          color="#D4AF37"
          transparent
          opacity={hovered || isSelected ? 0.85 : 0.45}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Compact, wrapped museum plaque — max-width 140px, zero clipping on 390px screens */}
      {(isWingFocused || hovered || isSelected) && (
        <Html
          position={[0, 2.78, 0]}
          center
          distanceFactor={14}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none max-w-[140px] whitespace-normal break-words rounded-lg border border-[#D4AF37]/45 bg-[#15120F]/92 px-2.5 py-1 text-center text-[9px] font-semibold uppercase leading-tight tracking-[0.12em] text-[#F5EFE6] shadow-lg backdrop-blur-md">
            {compactPlaqueLabel(exhibit.title)}
          </div>
        </Html>
      )}
    </group>
  );
}

export function Exhibits() {
  return (
    <group>
      {EXHIBITS.map((exhibit) => (
        <MuseumPlinth key={exhibit.id} exhibit={exhibit} />
      ))}
    </group>
  );
}
