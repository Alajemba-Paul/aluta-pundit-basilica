import { useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { EXHIBITS, type Exhibit } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';
import { consumeOrbitDrag } from './CameraController';
import { createMarblePBR } from './textures';

/** Exact 6 north works visible in the first home frame (390×844) */
const HOME_VISIBLE_IDS = new Set([
  'graben-labs',
  'moxie-markets',
  'percorium',
  'sabitax',
  'injective-contributor',
  'collegexyz-research',
]);

function compactPlaqueLabel(title: string): string {
  return title
    .replace('Injective Ambassador & Ecosystem Contributor', 'Injective · iBUILD')
    .replace('CollegeXYZ Research Competition', 'CollegeXYZ')
    .replace('26th FUTO SUG Executive Council', '26th SUG Exec')
    .replace('25th FUTO SUG Assembly (SRC)', '25th SUG SRC')
    .replace('FUTO Society of Students Journalists (FSSJ / NUJ)', 'FSSJ / NUJ')
    .replace('2019/2020 Nigerian Olympiad in Informatics', 'Informatics Gold')
    .replace('2017/18 Nigeria Spelling Bee (Abia State Qualifier)', 'Spelling Bee')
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
  const isSelected = selectedId === exhibit.id;
  const showLabel =
    activeWing === exhibit.wing ||
    (activeWing === 'home' && HOME_VISIBLE_IDS.has(exhibit.id)) ||
    hovered ||
    isSelected;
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
      {/* Contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.92, 28]} />
        <meshBasicMaterial color="#000" transparent opacity={0.45} depthWrite={false} />
      </mesh>

      {/* Quiet matte marble museum pedestal */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.16, 0.16, 1.16]} />
        <meshStandardMaterial
          map={marble.map}
          bumpMap={marble.bumpMap}
          bumpScale={0.03}
          roughnessMap={marble.roughnessMap}
          roughness={0.78}
          metalness={0.02}
        />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.0, 0.05, 1.0]} />
        <meshStandardMaterial color="#594629" metalness={0.45} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.86, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.39, 1.18, 24]} />
        <meshStandardMaterial
          map={marble.map}
          bumpMap={marble.bumpMap}
          bumpScale={0.035}
          roughness={0.76}
          metalness={0.02}
        />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.07, 24]} />
        <meshStandardMaterial
          color={lit ? '#D4AF37' : '#6A5534'}
          metalness={0.5}
          roughness={0.48}
        />
      </mesh>
      <mesh position={[0, 1.62, 0]} receiveShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.1, 24]} />
        <meshStandardMaterial map={marble.map} roughness={0.7} metalness={0.02} />
      </mesh>

      {/* Framed photograph atop pedestal */}
      {photo ? (
        <group position={[0, 2.22, 0]}>
          <mesh>
            <boxGeometry args={[0.78, 0.98, 0.06]} />
            <meshStandardMaterial color="#2E2318" metalness={0.35} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[0.68, 0.86]} />
            <meshStandardMaterial map={photo} roughness={0.75} metalness={0.0} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 2.08, 0]}>
          <mesh>
            <boxGeometry args={[0.72, 0.56, 0.05]} />
            <meshStandardMaterial color="#201C18" metalness={0.28} roughness={0.68} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[0.62, 0.46]} />
            <meshStandardMaterial color="#141210" roughness={0.85} metalness={0.0} />
          </mesh>
        </group>
      )}

      {showLabel && (
        <Html
          position={[0, 2.86, 0]}
          center
          distanceFactor={14}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none max-w-[126px] whitespace-normal break-words rounded-[6px] border border-[rgba(212,175,55,0.45)] bg-[#141210] px-2 py-1 text-center text-[9px] font-medium leading-tight text-[#F4F1EC]">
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
