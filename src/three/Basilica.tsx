import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CLUB_CRESTS, IDENTITY } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';
import {
  createClubCrestTexture,
  createGoldMosaicTexture,
  createInscriptionTexture,
  createMarbleTexture,
  createMonogramTexture,
  createTerracottaTexture,
  createTechWallTexture,
} from './textures';

interface BasilicaProps {
  isMobile: boolean;
}

const COLUMN_RING_POSITIONS: [number, number][] = [
  // Four grand pendentive corners + flanking colonnade pairs
  [-8.6, -8.6],
  [8.6, -8.6],
  [-8.6, 8.6],
  [8.6, 8.6],
  [-5.6, -9.2],
  [5.6, -9.2],
  [-9.2, -5.6],
  [9.2, -5.6],
  [-9.2, 5.6],
  [9.2, 5.6],
  [-5.6, 9.2],
  [5.6, 9.2],
  // North apse framing columns
  [-7.5, -14.5],
  [7.5, -14.5],
  // East rotunda columns
  [14.2, -6.2],
  [14.2, 6.2],
  // West gallery columns
  [-14.2, -6.2],
  [-14.2, 6.2],
];

function PortraitMedallion() {
  const monogramTex = useMemo(() => createMonogramTexture(IDENTITY.monogram), []);
  const [portraitTex, setPortraitTex] = useState<THREE.Texture | null>(null);
  const frameRef = useRef<THREE.Group>(null);
  const theme = useMuseumStore((s) => s.theme);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      IDENTITY.portrait,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setPortraitTex(tex);
      },
      undefined,
      () => {
        // Fallback silently to the imperial gold PA monogram
        if (active) setPortraitTex(null);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useFrame(({ clock }) => {
    if (!frameRef.current) return;
    frameRef.current.position.y = 2.85 + Math.sin(clock.getElapsedTime() * 0.7) * 0.04;
  });

  const isDark = theme === 'candlelit-dark';

  return (
    <group ref={frameRef} position={[0, 2.85, -1.8]}>
      {/* Outer sculpted gold Byzantine laurel ring */}
      <mesh>
        <torusGeometry args={[1.48, 0.13, 18, 48]} />
        <meshStandardMaterial
          color="#D4AF37"
          metalness={0.86}
          roughness={0.22}
          emissive="#8F6B18"
          emissiveIntensity={isDark ? 0.35 : 0.1}
        />
      </mesh>
      {/* Inner beaded halo ring */}
      <mesh position={[0, 0, 0.03]}>
        <torusGeometry args={[1.3, 0.045, 12, 48]} />
        <meshStandardMaterial
          color="#F0D060"
          metalness={0.92}
          roughness={0.18}
          emissive="#D4AF37"
          emissiveIntensity={isDark ? 0.48 : 0.14}
        />
      </mesh>
      {/* Dark bronze backing */}
      <mesh position={[0, 0, -0.04]}>
        <cylinderGeometry args={[1.46, 1.46, 0.12, 48]} />
        <meshStandardMaterial color="#1E170F" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Circular portrait canvas (or monogram fallback) */}
      <mesh position={[0, 0, 0.035]}>
        <circleGeometry args={[1.28, 48]} />
        <meshStandardMaterial
          map={portraitTex ?? monogramTex}
          roughness={0.38}
          metalness={portraitTex ? 0.06 : 0.28}
        />
      </mesh>
    </group>
  );
}

function Chandelier() {
  const groupRef = useRef<THREE.Group>(null);
  const theme = useMuseumStore((s) => s.theme);
  const isDark = theme === 'candlelit-dark';

  const lampsOuter = useMemo(() => {
    const arr: [number, number][] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      arr.push([Math.cos(a) * 4.4, Math.sin(a) * 4.4]);
    }
    return arr;
  }, []);

  const lampsInner = useMemo(() => {
    const arr: [number, number][] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      arr.push([Math.cos(a) * 2.1, Math.sin(a) * 2.1]);
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    // Imperceptibly gentle cathedral sway
    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.14) * 0.05;
  });

  return (
    <group ref={groupRef} position={[0, 6.2, 0]}>
      {/* Central suspension cable */}
      <mesh position={[0, 5.4, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 10.8, 8]} />
        <meshStandardMaterial color="#B89122" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* 4 diagonal suspension chains */}
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((a, i) => (
        <mesh
          key={i}
          position={[Math.cos(a) * 2.2, 2.5, Math.sin(a) * 2.2]}
          rotation={[Math.sin(a) * 0.68, 0, -Math.cos(a) * 0.68]}
        >
          <cylinderGeometry args={[0.025, 0.025, 6.6, 6]} />
          <meshStandardMaterial color="#B89122" metalness={0.82} roughness={0.3} />
        </mesh>
      ))}
      {/* Outer Hagia Sophia horos ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.4, 0.09, 12, 48]} />
        <meshStandardMaterial color="#C89E2A" metalness={0.86} roughness={0.25} />
      </mesh>
      {/* Inner ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.45, 0]}>
        <torusGeometry args={[2.1, 0.07, 10, 32]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Oil lamps on outer ring */}
      {lampsOuter.map(([x, z], i) => (
        <mesh key={`o-${i}`} position={[x, 0.2, z]}>
          <sphereGeometry args={[0.13, 10, 10]} />
          <meshStandardMaterial
            color="#FFE8A3"
            emissive="#FFB340"
            emissiveIntensity={isDark ? 2.4 : 0.85}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* Oil lamps on inner ring */}
      {lampsInner.map(([x, z], i) => (
        <mesh key={`i-${i}`} position={[x, 0.62, z]}>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshStandardMaterial
            color="#FFE8A3"
            emissive="#FFB340"
            emissiveIntensity={isDark ? 2.2 : 0.75}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function MarbleColumn({
  position,
  height = 8.4,
  marbleTex,
}: {
  position: [number, number, number];
  height?: number;
  marbleTex: THREE.CanvasTexture;
}) {
  return (
    <group position={position}>
      {/* Square stone plinth */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.18, 0.7, 1.18]} />
        <meshStandardMaterial color="#C8B698" roughness={0.62} metalness={0.08} />
      </mesh>
      {/* Gold base ring */}
      <mesh position={[0, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.46, 0.08, 8, 20]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.26} />
      </mesh>
      {/* Fluted-feel shaft */}
      <mesh position={[0, height / 2 + 0.4, 0]}>
        <cylinderGeometry args={[0.42, 0.48, height - 0.8, 16]} />
        <meshStandardMaterial map={marbleTex} roughness={0.34} metalness={0.08} />
      </mesh>
      {/* Byzantine basket capital */}
      <mesh position={[0, height + 0.12, 0]}>
        <cylinderGeometry args={[0.68, 0.44, 0.64, 12]} />
        <meshStandardMaterial color="#C9A227" metalness={0.78} roughness={0.32} />
      </mesh>
      {/* Abacus slab */}
      <mesh position={[0, height + 0.52, 0]}>
        <boxGeometry args={[1.45, 0.22, 1.45]} />
        <meshStandardMaterial color="#BFA988" roughness={0.55} />
      </mesh>
    </group>
  );
}

export function Basilica({ isMobile }: BasilicaProps) {
  const theme = useMuseumStore((s) => s.theme);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const isDark = theme === 'candlelit-dark';

  const lightMarble = useMemo(() => createMarbleTexture('light'), []);
  const darkMarble = useMemo(() => createMarbleTexture('dark'), []);
  const goldMosaic = useMemo(() => createGoldMosaicTexture(), []);
  const terracotta = useMemo(() => createTerracottaTexture(), []);
  const techWallTex = useMemo(() => createTechWallTexture(), []);
  const navePlaqueTex = useMemo(
    () => createInscriptionTexture('Aluta Pundit', 'Hagia Sophia Digital Basilica · Owerri, Nigeria'),
    [],
  );

  const clubTextures = useMemo(
    () =>
      CLUB_CRESTS.map((c) => ({
        ...c,
        tex: createClubCrestTexture(c.monogram, c.name, c.motto, c.primary, c.secondary),
      })),
    [],
  );

  const floorTex = isDark ? darkMarble : lightMarble;
  const wallTint = isDark ? '#181F2E' : '#EAE0CC';
  const columnTex = isDark ? darkMarble : lightMarble;

  const clerestoryAngles = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < 20; i++) {
      arr.push((i / 20) * Math.PI * 2);
    }
    return arr;
  }, []);

  return (
    <group>
      {/* ── MAIN VEINED MARBLE FLOOR ─────────────────────────────────────────── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow={!isMobile}>
        <circleGeometry args={[28, 64]} />
        <meshStandardMaterial
          map={floorTex}
          roughness={isDark ? 0.24 : 0.34}
          metalness={isDark ? 0.22 : 0.08}
        />
      </mesh>

      {/* Central compass-rose inlay rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[2.5, 2.72, 48]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[5.9, 6.18, 64]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[2.75, 5.88, 64]} />
        <meshStandardMaterial
          color={isDark ? '#1A2334' : '#8C3B2B'}
          roughness={0.45}
          metalness={0.12}
          opacity={0.72}
          transparent
        />
      </mesh>

      {/* ── SOARING CENTRAL DOME WITH CLERESTORY WINDOWS ─────────────────────── */}
      <group position={[0, 10.6, 0]}>
        {/* Main gold mosaic hemisphere shell */}
        <mesh>
          <sphereGeometry args={[12.4, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial
            map={goldMosaic}
            color={isDark ? '#8B702A' : '#E8CF84'}
            roughness={0.48}
            metalness={0.45}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Dome base cornice ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[12.35, 0.28, 12, 64]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.26} />
        </mesh>

        {/* 20 Clerestory arched sunlit window panels */}
        {clerestoryAngles.map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 11.95, 1.35, Math.sin(a) * 11.95]}
            rotation={[0, -a + Math.PI / 2, 0]}
          >
            <planeGeometry args={[1.35, 2.25]} />
            <meshBasicMaterial
              color={isDark ? '#2B3E63' : '#FFF1C2'}
              transparent
              opacity={isDark ? 0.45 : 0.85}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}

        {/* 8 Golden structural ribs converging at apex */}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI) / 4, 0]}>
            <torusGeometry args={[12.22, 0.14, 8, 48, Math.PI]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.22} />
          </mesh>
        ))}

        {/* Apex oculus medallion */}
        <mesh position={[0, 12.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.55, 32]} />
          <meshBasicMaterial color={isDark ? '#3D4F78' : '#FFF5CF'} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* ── FOUR GRAND PENDENTIVE ARCHES ─────────────────────────────────────── */}
      {[
        { pos: [0, 8.6, -9.2] as [number, number, number], rot: [0, 0, 0] as [number, number, number], wing: 'ventures' as const },
        { pos: [0, 8.6, 9.2] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number], wing: 'nave' as const },
        { pos: [9.2, 8.6, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number], wing: 'governance' as const },
        { pos: [-9.2, 8.6, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number], wing: 'media' as const },
      ].map((arch, idx) => (
        <group
          key={idx}
          position={arch.pos}
          rotation={arch.rot}
          onClick={(e) => {
            e.stopPropagation();
            if (arch.wing !== 'nave') setActiveWing(arch.wing);
          }}
        >
          <mesh>
            <torusGeometry args={[6.2, 0.36, 12, 40, Math.PI]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, -0.22]}>
            <torusGeometry args={[6.65, 0.42, 10, 40, Math.PI]} />
            <meshStandardMaterial map={terracotta} roughness={0.62} />
          </mesh>
        </group>
      ))}

      {/* ── PERIMETER BASILICA DRUM & APSES ──────────────────────────────────── */}
      <mesh position={[0, 5.4, 0]}>
        <cylinderGeometry args={[21.5, 21.5, 11.2, 32, 1, true]} />
        <meshStandardMaterial
          map={terracotta}
          color={wallTint}
          roughness={0.78}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Hanging Hagia Sophia Horos Chandelier */}
      <Chandelier />

      {/* Central Nave Portrait Medallion & Inscription Plaque */}
      <PortraitMedallion />
      <mesh position={[0, 0.85, -1.8]}>
        <boxGeometry args={[3.4, 0.85, 0.14]} />
        <meshStandardMaterial map={navePlaqueTex} roughness={0.35} metalness={0.35} />
      </mesh>

      {/* Fluted Byzantine Columns */}
      {COLUMN_RING_POSITIONS.map(([x, z], idx) => (
        <MarbleColumn key={idx} position={[x, 0, z]} marbleTex={columnTex} />
      ))}

      {/* ── NORTH APSE: TECH STACK MOSAIC WALL ───────────────────────────────── */}
      <group position={[0, 3.6, -18.8]}>
        {/* Outer gold frame */}
        <mesh position={[0, 0, -0.1]}>
          <boxGeometry args={[10.8, 5.6, 0.28]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.84} roughness={0.25} />
        </mesh>
        {/* Inlaid mosaic canvas */}
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[10.2, 5.05]} />
          <meshStandardMaterial
            map={techWallTex}
            roughness={0.32}
            metalness={0.18}
            emissive="#1B2234"
            emissiveIntensity={isDark ? 0.5 : 0.08}
          />
        </mesh>
      </group>

      {/* ── WEST WING: BROADCAST MICROPHONE MOTIF ────────────────────────────── */}
      <group position={[-15.8, 2.2, 0.8]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.08, 0.12, 1.4, 12]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <capsuleGeometry args={[0.28, 0.42, 8, 16]} />
          <meshStandardMaterial color="#C89E2A" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.42, 0.035, 8, 24]} />
          <meshStandardMaterial color="#F0D060" metalness={0.92} roughness={0.18} />
        </mesh>
      </group>

      {/* ── SOUTH-WEST ARENA: MAN UTD & HEARTLAND FC CREST PLAQUES ───────────── */}
      {clubTextures.map((crest) => (
        <group
          key={crest.id}
          position={crest.position}
          rotation={crest.rotation}
        >
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[1.95, 1.95, 0.14]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.76, 1.76]} />
            <meshStandardMaterial map={crest.tex} roughness={0.35} metalness={0.18} />
          </mesh>
        </group>
      ))}

      {/* ── SOUTH-EAST ALTAR OF CONNECTION (CONTACT) ─────────────────────────── */}
      <group
        position={[11.6, 0, 10.2]}
        rotation={[0, -Math.PI * 0.72, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setActiveWing('contact');
        }}
      >
        {/* Stepped marble dais */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[3.4, 3.8, 0.36, 32]} />
          <meshStandardMaterial color={isDark ? '#1A2232' : '#E8DEC8'} roughness={0.38} />
        </mesh>
        {/* Illuminated altar plinth */}
        <mesh position={[0, 0.95, 0]}>
          <boxGeometry args={[2.8, 1.2, 1.2]} />
          <meshStandardMaterial color={isDark ? '#121824' : '#F4ECE0'} roughness={0.3} metalness={0.12} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <boxGeometry args={[3.1, 0.14, 1.4]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Floating glowing seal ring above altar */}
        <mesh position={[0, 2.75, 0]}>
          <torusGeometry args={[0.72, 0.06, 12, 32]} />
          <meshStandardMaterial
            color="#F0D060"
            metalness={0.92}
            roughness={0.15}
            emissive="#D4AF37"
            emissiveIntensity={isDark ? 1.8 : 0.45}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
