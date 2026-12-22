import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CLUB_CRESTS, IDENTITY, type WingId } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';
import {
  createArchPlaqueTexture,
  createClubCrestTexture,
  createFloorPBR,
  createGoldMosaicPBR,
  createMarblePBR,
  createMonogramTexture,
  createStoneWallPBR,
  createTechWallTexture,
  createVisitorPlaqueTexture,
} from './textures';
import { FloorLightSweep, WallMosaics } from './WallMosaics';

interface BasilicaProps {
  isMobile: boolean;
}

const COLUMN_RING_POSITIONS: [number, number][] = [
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
  [-7.5, -14.5],
  [7.5, -14.5],
  [14.2, -6.2],
  [14.2, 6.2],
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
        if (active) setPortraitTex(null);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const reducedMotion = usePrefersReducedMotion();

  useFrame(({ clock }) => {
    if (!frameRef.current || reducedMotion) return;
    frameRef.current.position.y = 3.05 + Math.sin(clock.getElapsedTime() * 0.65) * 0.045;
  });

  const isDark = theme === 'candlelit-dark';

  return (
    <group ref={frameRef} position={[0, 3.05, -1.8]}>
      <mesh>
        <torusGeometry args={[1.5, 0.13, 18, 48]} />
        <meshStandardMaterial
          color="#D4AF37"
          metalness={0.88}
          roughness={0.2}
          emissive="#8F6B18"
          emissiveIntensity={isDark ? 0.38 : 0.08}
        />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <torusGeometry args={[1.32, 0.04, 12, 48]} />
        <meshStandardMaterial
          color="#F0D060"
          metalness={0.92}
          roughness={0.16}
          emissive="#D4AF37"
          emissiveIntensity={isDark ? 0.5 : 0.12}
        />
      </mesh>
      <mesh position={[0, 0, -0.04]}>
        <cylinderGeometry args={[1.48, 1.48, 0.12, 48]} />
        <meshStandardMaterial color="#1B140E" metalness={0.72} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <circleGeometry args={[1.3, 48]} />
        <meshStandardMaterial
          map={portraitTex ?? monogramTex}
          roughness={0.35}
          metalness={portraitTex ? 0.06 : 0.28}
        />
      </mesh>
    </group>
  );
}

function Chandelier() {
  const groupRef = useRef<THREE.Group>(null);
  const theme = useMuseumStore((s) => s.theme);
  const firstPointerImpulse = useMuseumStore((s) => s.firstPointerImpulse);
  const reducedMotion = usePrefersReducedMotion();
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
    if (!groupRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    let boost = 0;
    if (firstPointerImpulse) {
      const elapsed = (performance.now() - firstPointerImpulse.timestamp) * 0.001;
      if (elapsed < 2.2) {
        boost = (1 - elapsed / 2.2) * Math.sin(elapsed * 4.2) * 0.045;
      }
    }
    groupRef.current.rotation.y = Math.sin(t * 0.14) * 0.055;
    groupRef.current.rotation.z = Math.sin(t * 0.22) * 0.012 + boost;
  });

  return (
    <group ref={groupRef} position={[0, 6.25, 0]}>
      <mesh position={[0, 5.4, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 10.8, 8]} />
        <meshStandardMaterial color="#B89122" metalness={0.86} roughness={0.26} />
      </mesh>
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
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.4, 0.09, 12, 48]} />
        <meshStandardMaterial color="#C89E2A" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.45, 0]}>
        <torusGeometry args={[2.1, 0.07, 10, 32]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.22} />
      </mesh>
      {lampsOuter.map(([x, z], i) => (
        <mesh key={`o-${i}`} position={[x, 0.2, z]}>
          <sphereGeometry args={[0.13, 10, 10]} />
          <meshStandardMaterial
            color="#FFE8A3"
            emissive="#FFB340"
            emissiveIntensity={isDark ? 2.4 : 0.8}
            toneMapped={false}
          />
        </mesh>
      ))}
      {lampsInner.map(([x, z], i) => (
        <mesh key={`i-${i}`} position={[x, 0.62, z]}>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshStandardMaterial
            color="#FFE8A3"
            emissive="#FFB340"
            emissiveIntensity={isDark ? 2.2 : 0.72}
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
  stoneColor,
  marble,
}: {
  position: [number, number, number];
  height?: number;
  stoneColor: string;
  marble: ReturnType<typeof createMarblePBR>;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.18, 0.7, 1.18]} />
        <meshStandardMaterial map={marble.map} bumpMap={marble.bumpMap} bumpScale={0.05} color={stoneColor} roughness={0.62} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.46, 0.08, 8, 20]} />
        <meshStandardMaterial color="#8C6E34" metalness={0.7} roughness={0.36} />
      </mesh>
      <mesh position={[0, height / 2 + 0.4, 0]}>
        <cylinderGeometry args={[0.42, 0.48, height - 0.8, 24]} />
        <meshStandardMaterial map={marble.map} bumpMap={marble.bumpMap} bumpScale={0.06} color={stoneColor} roughness={0.5} metalness={0.05} />
      </mesh>
      <mesh position={[0, height + 0.12, 0]}>
        <cylinderGeometry args={[0.68, 0.44, 0.64, 16]} />
        <meshStandardMaterial color="#8C6E34" metalness={0.72} roughness={0.34} />
      </mesh>
      <mesh position={[0, height + 0.52, 0]}>
        <boxGeometry args={[1.45, 0.22, 1.45]} />
        <meshStandardMaterial map={marble.map} color={stoneColor} roughness={0.55} metalness={0.04} />
      </mesh>
    </group>
  );
}

/** Dedicated illuminated Guestbook Visitor Wall in the South-East Alcove */
function VisitorWall() {
  const entries = useMuseumStore((s) => s.guestbookEntries);
  const setGuestbookOpen = useMuseumStore((s) => s.setGuestbookOpen);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const theme = useMuseumStore((s) => s.theme);
  const isDark = theme === 'candlelit-dark';

  const visible = entries.slice(0, 6);
  const plaqueTextures = useMemo(
    () => visible.map((e) => createVisitorPlaqueTexture(e.name, e.message)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible.map((e) => `${e.id}:${e.name}:${e.message}`).join('|')],
  );

  const headerTex = useMemo(() => createArchPlaqueTexture('Visitor Wall · Sign'), []);

  const slots: [number, number][] = [
    [-2.4, 1.2],
    [0, 1.2],
    [2.4, 1.2],
    [-2.4, -0.35],
    [0, -0.35],
    [2.4, -0.35],
  ];

  return (
    <group
      position={[12.8, 2.7, 11.8]}
      rotation={[0, -Math.PI * 0.72, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setActiveWing('guestbook');
        setGuestbookOpen(true);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stone backing wall */}
      <mesh position={[0, 0, -0.18]}>
        <boxGeometry args={[8.2, 4.4, 0.28]} />
        <meshStandardMaterial color={isDark ? '#1B1612' : '#D9CCBA'} roughness={0.65} />
      </mesh>
      {/* Gold frame perimeter */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[7.8, 4.0, 0.08]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[7.5, 3.7]} />
        <meshStandardMaterial color={isDark ? '#120E0B' : '#241C16'} roughness={0.55} />
      </mesh>

      {/* Header plaque */}
      <mesh position={[0, 2.52, 0.06]}>
        <planeGeometry args={[4.4, 0.92]} />
        <meshStandardMaterial map={headerTex} roughness={0.35} />
      </mesh>

      {/* Etched gold-framed visitor signature plaques */}
      {plaqueTextures.map((tex, idx) => {
        const [x, y] = slots[idx];
        return (
          <mesh key={idx} position={[x, y, 0.05]}>
            <planeGeometry args={[2.15, 0.98]} />
            <meshStandardMaterial
              map={tex}
              roughness={0.32}
              metalness={0.22}
              emissive="#8F6B18"
              emissiveIntensity={isDark ? 0.25 : 0.05}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export function Basilica({ isMobile }: BasilicaProps) {
  const theme = useMuseumStore((s) => s.theme);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const isDark = theme === 'candlelit-dark';

  const darkFloor = useMemo(() => createFloorPBR('dark'), []);
  const lightFloor = useMemo(() => createFloorPBR('light'), []);
  const wallPBR = useMemo(() => createStoneWallPBR(), []);
  const marble = useMemo(() => createMarblePBR(12), []);
  const domePBR = useMemo(() => createGoldMosaicPBR(), []);
  const techWallTex = useMemo(() => createTechWallTexture(), []);

  const archPlaques = useMemo(
    () => [
      { wing: 'projects' as WingId, pos: [0, 8.6, -9.2] as [number, number, number], rot: [0, 0, 0] as [number, number, number], tex: createArchPlaqueTexture('Projects') },
      { wing: 'achievements' as WingId, pos: [0, 8.6, 9.2] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number], tex: createArchPlaqueTexture('Achievements') },
      { wing: 'leadership' as WingId, pos: [9.2, 8.6, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number], tex: createArchPlaqueTexture('Leadership') },
      { wing: 'media' as WingId, pos: [-9.2, 8.6, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number], tex: createArchPlaqueTexture('Media & Writing') },
    ],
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

  const floorPBR = isDark ? darkFloor : lightFloor;
  const wallColor = isDark ? '#B5A690' : '#E4D8C4';
  const columnColor = isDark ? '#C4B49C' : '#E7DCCB';

  const clerestoryAngles = useMemo(
    () => Array.from({ length: 20 }, (_, i) => (i / 20) * Math.PI * 2),
    [],
  );

  return (
    <group>
      {/* PBR Stoned Mosaic Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow={!isMobile}>
        <circleGeometry args={[28, 64]} />
        <meshStandardMaterial
          map={floorPBR.map}
          bumpMap={floorPBR.bumpMap}
          bumpScale={0.04}
          roughnessMap={floorPBR.roughnessMap}
          roughness={0.85}
          metalness={isDark ? 0.24 : 0.08}
        />
      </mesh>

      {/* Central Compass-Rose Porphyry & Gold Inlay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[2.5, 2.72, 48]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[5.9, 6.18, 64]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.26} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[2.75, 5.88, 64]} />
        <meshStandardMaterial
          color={isDark ? '#2B1715' : '#6B2F27'}
          roughness={0.42}
          metalness={0.14}
          opacity={0.78}
          transparent
        />
      </mesh>

      {/* Soaring Central Dome with Clerestory Windows & Gold Mosaic PBR */}
      <group position={[0, 10.6, 0]}>
        <mesh>
          <sphereGeometry args={[12.4, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial
            map={domePBR.map}
            bumpMap={domePBR.bumpMap}
            bumpScale={0.05}
            roughnessMap={domePBR.roughnessMap}
            color={isDark ? '#8C6F2A' : '#E5CC84'}
            roughness={0.62}
            metalness={0.48}
            side={THREE.BackSide}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[12.35, 0.28, 12, 64]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.24} />
        </mesh>

        {clerestoryAngles.map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 11.95, 1.35, Math.sin(a) * 11.95]}
            rotation={[0, -a + Math.PI / 2, 0]}
          >
            <planeGeometry args={[1.35, 2.25]} />
            <meshBasicMaterial
              color={isDark ? '#423A2E' : '#FFF1C2'}
              transparent
              opacity={isDark ? 0.42 : 0.86}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}

        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI) / 4, 0]}>
            <torusGeometry args={[12.22, 0.14, 8, 48, Math.PI]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}

        <mesh position={[0, 12.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.55, 32]} />
          <meshBasicMaterial color={isDark ? '#544634' : '#FFF6D4'} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Four Grand Pendentive Arches with HR-Friendly Wing Plaques */}
      {archPlaques.map((arch) => (
        <group
          key={arch.wing}
          position={arch.pos}
          rotation={arch.rot}
          onClick={(e) => {
            e.stopPropagation();
            setActiveWing(arch.wing);
          }}
        >
          <mesh>
            <torusGeometry args={[6.2, 0.34, 12, 40, Math.PI]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.84} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0, -0.22]}>
            <torusGeometry args={[6.65, 0.42, 10, 40, Math.PI]} />
            <meshStandardMaterial
              map={wallPBR.map}
              bumpMap={wallPBR.bumpMap}
              bumpScale={0.04}
              color={wallColor}
              roughness={0.82}
            />
          </mesh>
          {/* Floating Wing Plaque at crown of arch */}
          <mesh position={[0, 5.1, 0.1]}>
            <planeGeometry args={[3.6, 0.9]} />
            <meshStandardMaterial map={arch.tex} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Low-Contrast Aged Byzantine Stone Perimeter Wall */}
      <mesh position={[0, 5.4, 0]}>
        <cylinderGeometry args={[21.5, 21.5, 11.2, 32, 1, true]} />
        <meshStandardMaterial
          map={wallPBR.map}
          bumpMap={wallPBR.bumpMap}
          bumpScale={0.035}
          roughnessMap={wallPBR.roughnessMap}
          color={wallColor}
          roughness={0.94}
          side={THREE.BackSide}
        />
      </mesh>

      <Chandelier />
      <PortraitMedallion />

      {COLUMN_RING_POSITIONS.map(([x, z], idx) => (
        <MarbleColumn key={idx} position={[x, 0, z]} stoneColor={columnColor} marble={marble} />
      ))}

      {/* North Wing: Tech Stack Mosaic Wall */}
      <group position={[0, 3.6, -18.8]}>
        <mesh position={[0, 0, -0.1]}>
          <boxGeometry args={[10.8, 5.6, 0.28]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.84} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[10.2, 5.05]} />
          <meshStandardMaterial
            map={techWallTex}
            roughness={0.32}
            metalness={0.18}
            emissive="#1B140E"
            emissiveIntensity={isDark ? 0.45 : 0.06}
          />
        </mesh>
      </group>

      {/* West Wing: Broadcast Microphone Motif */}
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

      {/* South Wing: Framed Club Crest Easter-Egg Plaques */}
      {clubTextures.map((crest) => (
        <group key={crest.id} position={crest.position} rotation={crest.rotation}>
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

      {/* South-East Alcove: Guestbook Visitor Wall */}
      <VisitorWall />

      {/* 4D Sweeping Golden Floor Light Band & Framed Wall Mosaic Gallery */}
      <FloorLightSweep />
      <WallMosaics />

      {/* South-West Exit Altar: Contact */}
      <group
        position={[-12.2, 0, 11.4]}
        rotation={[0, Math.PI * 0.72, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setActiveWing('contact');
        }}
      >
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[3.2, 3.6, 0.36, 32]} />
          <meshStandardMaterial color={isDark ? '#1E1813' : '#E2D6C3'} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <boxGeometry args={[2.7, 1.2, 1.15]} />
          <meshStandardMaterial color={isDark ? '#15110E' : '#F4EEE3'} roughness={0.32} metalness={0.12} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <boxGeometry args={[3.0, 0.14, 1.35]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 2.7, 0]}>
          <torusGeometry args={[0.7, 0.06, 12, 32]} />
          <meshStandardMaterial
            color="#F0D060"
            metalness={0.92}
            roughness={0.15}
            emissive="#D4AF37"
            emissiveIntensity={isDark ? 1.8 : 0.42}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
