import { useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { EXHIBITS, type Exhibit } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';
import { consumeOrbitDrag } from './CameraController';
import { createMarblePBR } from './textures';

const ACCENT_HEX: Record<NonNullable<Exhibit['accent']>, string> = {
  gold: '#D4AF37',
  porphyry: '#C9654B',
  emerald: '#4FC38E',
  sapphire: '#6FA3FF',
};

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

function useExhibitTexture(src?: string) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!src) {
      setTex(null);
      return;
    }
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      src,
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 8;
        setTex(loaded);
      },
      undefined,
      () => active && setTex(null),
    );
    return () => {
      active = false;
    };
  }, [src]);
  return tex;
}

function MuseumPlinth({ exhibit }: { exhibit: Exhibit }) {
  const [hovered, setHovered] = useState(false);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const selectedId = useMuseumStore((s) => s.selectedExhibit?.id);
  const activeWing = useMuseumStore((s) => s.activeWing);
  const theme = useMuseumStore((s) => s.theme);
  const isSelected = selectedId === exhibit.id;
  const isWingFocused = activeWing === exhibit.wing;
  const isDark = theme === 'candlelit-dark';
  const accent = ACCENT_HEX[exhibit.accent ?? 'gold'];
  const photo = useExhibitTexture(exhibit.image ?? exhibit.gallery?.[0]?.src);
  const marble = useMemo(() => createMarblePBR(exhibit.id.length * 17 + 40), [exhibit.id]);

  const handleOpen = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (consumeOrbitDrag()) return;
    selectExhibit(exhibit);
  };

  const lit = hovered || isSelected;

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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.95, 32]} />
        <meshBasicMaterial color="#000" transparent opacity={isDark ? 0.42 : 0.16} depthWrite={false} />
      </mesh>

      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.16, 1.18]} />
        <meshStandardMaterial map={marble.map} bumpMap={marble.bumpMap} bumpScale={0.04} roughnessMap={marble.roughnessMap} roughness={0.55} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.02, 0.06, 1.02]} />
        <meshStandardMaterial color="#6E5428" metalness={0.72} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.86, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.4, 1.18, 28]} />
        <meshStandardMaterial map={marble.map} bumpMap={marble.bumpMap} bumpScale={0.05} roughness={0.48} metalness={0.05} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.46, 0.46, 0.08, 28]} />
        <meshStandardMaterial color="#8A6A32" metalness={0.78} roughness={0.32} emissive={lit ? accent : '#000'} emissiveIntensity={lit ? 0.25 : 0} />
      </mesh>
      <mesh position={[0, 1.62, 0]} receiveShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.1, 28]} />
        <meshStandardMaterial map={marble.map} roughness={0.42} metalness={0.06} />
      </mesh>

      {photo ? (
        <group position={[0, 2.22, 0]}>
          <mesh>
            <boxGeometry args={[0.78, 0.98, 0.06]} />
            <meshStandardMaterial color="#3A2A16" metalness={0.55} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[0.68, 0.86]} />
            <meshStandardMaterial map={photo} roughness={0.55} metalness={0.02} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 1.05, 0.36]}>
          <boxGeometry args={[0.46, 0.28, 0.02]} />
          <meshStandardMaterial color="#2A2118" metalness={0.45} roughness={0.46} emissive={accent} emissiveIntensity={0.08} />
        </mesh>
      )}

      <mesh position={[0, 3.15, 0]}>
        <cylinderGeometry args={[0.05, 0.42, 1.7, 16, 1, true]} />
        <meshBasicMaterial color="#FFE2A3" transparent opacity={lit ? 0.07 : 0.028} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {(isWingFocused || hovered || isSelected) && (
        <Html position={[0, 2.9, 0]} center distanceFactor={14} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none max-w-[140px] whitespace-normal break-words rounded-md border border-[#D4AF37]/50 bg-[#14110E]/88 px-2 py-1 text-center text-[9px] font-semibold uppercase leading-tight tracking-[0.12em] text-[#F5EFE6]">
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
