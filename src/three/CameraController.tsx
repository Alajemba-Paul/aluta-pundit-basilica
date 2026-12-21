import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WINGS } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

export function CameraController() {
  const { camera, gl } = useThree();
  const activeWing = useMuseumStore((s) => s.activeWing);

  const currentLookAt = useRef(new THREE.Vector3(0, 2.55, 0));
  const targetPos = useRef(new THREE.Vector3(0, 3.6, 13.8));
  const targetLookAt = useRef(new THREE.Vector3(0, 2.55, 0));

  // Gentle drag/tilt parallax offset around current viewpoint (touch + mouse friendly)
  const dragOffset = useRef({ x: 0, y: 0 });
  const targetOffset = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const wing = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];
    targetPos.current.set(...wing.cameraPosition);
    targetLookAt.current.set(...wing.cameraTarget);
    // Reset parallax offset smoothly when gliding to a new wing
    targetOffset.current = { x: 0, y: 0 };
  }, [activeWing]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging.current = true;
      lastPointer.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging.current) {
        const dx = (e.clientX - lastPointer.current.x) / Math.max(window.innerWidth, 1);
        const dy = (e.clientY - lastPointer.current.y) / Math.max(window.innerHeight, 1);
        lastPointer.current = { x: e.clientX, y: e.clientY };
        targetOffset.current.x = THREE.MathUtils.clamp(targetOffset.current.x - dx * 2.8, -1.6, 1.6);
        targetOffset.current.y = THREE.MathUtils.clamp(targetOffset.current.y + dy * 1.4, -0.75, 0.9);
      } else if (e.pointerType === 'mouse') {
        // Very subtle ambient mouse parallax on desktop
        const nx = (e.clientX / window.innerWidth - 0.5) * 0.65;
        const ny = (e.clientY / window.innerHeight - 0.5) * -0.3;
        targetOffset.current.x = nx;
        targetOffset.current.y = ny;
      }
    };

    const onPointerUp = () => {
      isDragging.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta * 3.1, 1);
    dragOffset.current.x = THREE.MathUtils.lerp(dragOffset.current.x, targetOffset.current.x, dt);
    dragOffset.current.y = THREE.MathUtils.lerp(dragOffset.current.y, targetOffset.current.y, dt);

    const desiredPos = new THREE.Vector3(
      targetPos.current.x + dragOffset.current.x,
      targetPos.current.y + dragOffset.current.y * 0.65,
      targetPos.current.z,
    );

    camera.position.lerp(desiredPos, dt);
    currentLookAt.current.lerp(targetLookAt.current, dt * 1.15);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
