import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EXHIBITS } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';

interface WallFrameSpec {
  id: string;
  exhibitId: string;
  src: string;
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number];
}

const WALL_FRAMES: WallFrameSpec[] = [
  // East Wing (Leadership): SRC Certificate, Rotaract Certificate, Tree Planting, Project Execution
  {
    id: 'wf-src',
    exhibitId: 'sug-src-25',
    src: '/media/cert-src-2024.jpg',
    position: [18.8, 3.3, -3.8],
    rotation: [0, -Math.PI / 2 + 0.14, 0],
    size: [2.8, 2.0],
  },
  {
    id: 'wf-rotaract',
    exhibitId: 'rotaract-futo',
    src: '/media/cert-rotaract.jpg',
    position: [18.8, 3.3, 0.2],
    rotation: [0, -Math.PI / 2, 0],
    size: [2.8, 2.0],
  },
  {
    id: 'wf-tree',
    exhibitId: 'rotaract-futo',
    src: '/media/rotaract-tree-planting.jpg',
    position: [18.5, 3.3, 3.7],
    rotation: [0, -Math.PI / 2 - 0.14, 0],
    size: [2.1, 2.4],
  },
  {
    id: 'wf-project-exec',
    exhibitId: 'rotaract-futo',
    src: '/media/rotaract-project-execution.jpg',
    position: [17.7, 3.3, 6.7],
    rotation: [0, -Math.PI / 2 - 0.28, 0],
    size: [2.5, 2.0],
  },
  // West Wing (Media & Writing): FSSJ Award of Service & Triumph Portrait
  {
    id: 'wf-fssj',
    exhibitId: 'fssj-journalism',
    src: '/media/cert-fssj-2026.jpg',
    position: [-18.8, 3.3, -2.2],
    rotation: [0, Math.PI / 2 - 0.1, 0],
    size: [2.8, 2.0],
  },
  {
    id: 'wf-triumph',
    exhibitId: 'academic-thesis',
    src: '/media/paul-triumph.jpg',
    position: [-18.8, 3.3, 2.4],
    rotation: [0, Math.PI / 2 + 0.1, 0],
    size: [2.2, 2.8],
  },
  // South Wing (Achievements): Spelling Bee Cert & Graduate Medals Portrait
  {
    id: 'wf-spelling',
    exhibitId: 'spelling-bee',
    src: '/media/cert-spelling-bee.jpg',
    position: [-3.1, 3.3, 18.8],
    rotation: [0, Math.PI - 0.12, 0],
    size: [2.2, 2.8],
  },
  {
    id: 'wf-grad-medals',
    exhibitId: 'education-honours',
    src: '/media/paul-graduate-medals.jpg',
    position: [3.1, 3.3, 18.8],
    rotation: [0, Math.PI + 0.12, 0],
    size: [2.2, 2.8],
  },
  // North Wing (Projects): iBUILD Proof screenshot
  {
    id: 'wf-ibuild',
    exhibitId: 'injective-contributor',
    src: '/media/ibuild-proof.webp',
    position: [-8.8, 3.4, -17.6],
    rotation: [0, 0.24, 0],
    size: [1.9, 2.9],
  },
];

function FramedMosaic({ spec }: { spec: WallFrameSpec }) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const theme = useMuseumStore((s) => s.theme);
  const isDark = theme === 'candlelit-dark';

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      spec.src,
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        setTex(loaded);
      },
      undefined,
      () => {
        if (active) setTex(null);
      },
    );
    return () => {
      active = false;
    };
  }, [spec.src]);

  if (!tex) return null;

  const [w, h] = spec.size;

  return (
    <group
      position={spec.position}
      rotation={spec.rotation}
      onClick={(e) => {
        e.stopPropagation();
        const found = EXHIBITS.find((ex) => ex.id === spec.exhibitId);
        if (found) selectExhibit(found);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Recessed gold-beveled Byzantine frame */}
      <mesh position={[0, 0, -0.09]}>
        <boxGeometry args={[w + 0.34, h + 0.34, 0.16]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[w + 0.12, h + 0.12, 0.08]} />
        <meshStandardMaterial color="#15120F" roughness={0.5} />
      </mesh>
      {/* Framed artwork / certificate */}
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={tex}
          roughness={0.42}
          metalness={0.04}
          emissive="#2A2012"
          emissiveIntensity={isDark ? 0.18 : 0.04}
        />
      </mesh>
      {/* Warm museum spotlight cone from above */}
      <mesh position={[0, h / 2 + 1.1, 0.45]} rotation={[-0.25, 0, 0]}>
        <cylinderGeometry args={[0.16, w * 0.65, 2.2, 16, 1, true]} />
        <meshBasicMaterial
          color="#FFE3A6"
          transparent
          opacity={isDark ? 0.055 : 0.03}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/** 4D sweeping golden light band shader drifting continuously across the mosaic floor */
export function FloorLightSweep() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const theme = useMuseumStore((s) => s.theme);
  const reducedMotion = usePrefersReducedMotion();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0.11 },
      uColor: { value: new THREE.Color('#D4AF37') },
    }),
    [],
  );

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    if (!reducedMotion) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
    matRef.current.uniforms.uIntensity.value = theme === 'candlelit-dark' ? 0.11 : 0.075;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
      <circleGeometry args={[24, 64]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform float uIntensity;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float r = length(p);
            float sweepPos = sin(uTime * 0.22) * 1.15;
            float diag = (p.x * 0.72 + p.y * 0.68) - sweepPos;
            float band = exp(-diag * diag * 18.0);
            float fade = smoothstep(1.0, 0.25, r);
            float pulse = 0.78 + 0.22 * sin(uTime * 0.9);
            float alpha = band * fade * pulse * uIntensity;
            gl_FragColor = vec4(uColor, alpha);
          }
        `}
      />
    </mesh>
  );
}

export function WallMosaics() {
  return (
    <group>
      {WALL_FRAMES.map((spec) => (
        <FramedMosaic key={spec.id} spec={spec} />
      ))}
    </group>
  );
}
