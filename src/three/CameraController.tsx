import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WINGS } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

export function CameraController() {
  const { camera, gl } = useThree();
  const activeWing = useMuseumStore((s) => s.activeWing);
  const selectedExhibit = useMuseumStore((s) => s.selectedExhibit);

  const currentLookAt = useRef(new THREE.Vector3(0, 2.75, -1.6));
  const targetPos = useRef(new THREE.Vector3(0, 3.8, 13.6));
  const targetLookAt = useRef(new THREE.Vector3(0, 2.75, -1.6));

  const dragOffset = useRef({ x: 0, y: 0 });
  const targetOffset = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (selectedExhibit) {
      // Smoothly dolly the camera right up to the selected museum plinth
      const [px, , pz] = selectedExhibit.pedestalPosition;
      const toCenter = new THREE.Vector3(-px, 0, -pz);
      if (toCenter.lengthSq() < 0.01) toCenter.set(0, 0, 1);
      toCenter.normalize();
      const camX = px + toCenter.x * 4.4;
      const camZ = pz + toCenter.z * 4.4;
      targetPos.current.set(camX, 2.55, camZ);
      targetLookAt.current.set(px, 1.95, pz);
      targetOffset.current = { x: 0, y: 0 };
      return;
    }

    const wing = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];
    targetPos.current.set(...wing.cameraPosition);
    targetLookAt.current.set(...wing.cameraTarget);
    targetOffset.current = { x: 0, y: 0 };
  }, [activeWing, selectedExhibit]);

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
        targetOffset.current.x = THREE.MathUtils.clamp(targetOffset.current.x - dx * 3.0, -1.8, 1.8);
        targetOffset.current.y = THREE.MathUtils.clamp(targetOffset.current.y + dy * 1.4, -0.75, 0.9);
      } else if (e.pointerType === 'mouse') {
        targetOffset.current.x = (e.clientX / window.innerWidth - 0.5) * 0.75;
        targetOffset.current.y = (e.clientY / window.innerHeight - 0.5) * -0.3;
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

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta * 3.0, 1);
    const t = clock.getElapsedTime();

    const breatheX = Math.sin(t * 0.35) * 0.08;
    const breatheY = Math.cos(t * 0.45) * 0.05;

    dragOffset.current.x = THREE.MathUtils.lerp(dragOffset.current.x, targetOffset.current.x, dt);
    dragOffset.current.y = THREE.MathUtils.lerp(dragOffset.current.y, targetOffset.current.y, dt);

    const desiredPos = new THREE.Vector3(
      targetPos.current.x + dragOffset.current.x + breatheX,
      targetPos.current.y + dragOffset.current.y * 0.65 + breatheY,
      targetPos.current.z,
    );

    camera.position.lerp(desiredPos, dt);
    currentLookAt.current.lerp(targetLookAt.current, dt * 1.2);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
