import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface LightingRigProps {
  isMobile: boolean;
}

const BASE_BG = new THREE.Color('#0A0B0E');

export function LightingRig({ isMobile }: LightingRigProps) {
  const { scene } = useThree();
  const beamGroupRef = useRef<THREE.Group>(null);

  const beamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#F2DEC0',
        transparent: true,
        opacity: 0.022,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useFrame(() => {
    if (!(scene.background instanceof THREE.Color)) {
      scene.background = BASE_BG.clone();
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#0A0B0E', 0.022]} />
      <ambientLight color="#CFC6B8" intensity={0.7} />
      <hemisphereLight args={['#EDE4D4', '#3A3127', 0.45]} />
      <directionalLight
        position={[8, 18, 6]}
        intensity={0.95}
        color="#F0DEC2"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />

      {/* Grounded physical light pools over each wing */}
      <pointLight position={[0, 5.2, -13.4]} color="#FFE8C8" intensity={34} distance={22} decay={2} />
      <pointLight position={[0, 6.2, 0]} color="#F2D7A8" intensity={26} distance={26} decay={2} />
      <pointLight position={[13.6, 4.4, 0]} color="#F5DCBA" intensity={22} distance={18} decay={2} />
      <pointLight position={[-13.6, 4.4, 0]} color="#F5DCBA" intensity={22} distance={18} decay={2} />
      <pointLight position={[0, 4.4, 13.8]} color="#F5DCBA" intensity={22} distance={18} decay={2} />
      <pointLight position={[11.6, 4.2, 10.6]} color="#F5DCBA" intensity={18} distance={16} decay={2} />
      <pointLight position={[-11.6, 4.2, 10.6]} color="#F5DCBA" intensity={18} distance={16} decay={2} />

      {/* Quiet static clerestory light shaft over the north gallery */}
      <group ref={beamGroupRef}>
        <mesh position={[0, 9.0, -13.2]} rotation={[0.14, 0, 0]} material={beamMat}>
          <cylinderGeometry args={[0.9, 4.2, 15, 20, 1, true]} />
        </mesh>
      </group>
    </>
  );
}
