import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WINGS } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';

export function CameraController() {
  const { camera, gl } = useThree();
  const reducedMotion = usePrefersReducedMotion();
  const activeWing = useMuseumStore((s) => s.activeWing);
  const selectedExhibit = useMuseumStore((s) => s.selectedExhibit);
  const introComplete = useMuseumStore((s) => s.introComplete);
  const triggerFirstPointerImpulse = useMuseumStore((s) => s.triggerFirstPointerImpulse);

  const currentPos = useRef(new THREE.Vector3(0, reducedMotion ? 3.7 : 1.7, reducedMotion ? 13.6 : 15.8));
  const velPos = useRef(new THREE.Vector3());
  const currentLookAt = useRef(new THREE.Vector3(0, reducedMotion ? 2.8 : 6.4, -1.6));
  const velLook = useRef(new THREE.Vector3());

  const targetPos = useRef(new THREE.Vector3(0, 3.7, 13.6));
  const targetLookAt = useRef(new THREE.Vector3(0, 2.8, -1.6));

  const dragOffset = useRef({ x: 0, y: 0 });
  const targetOffset = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const hasSnappedIntro = useRef(false);

  // Sync camera target on wing / exhibit / intro skip
  useEffect(() => {
    if (selectedExhibit) {
      const [px, , pz] = selectedExhibit.pedestalPosition;
      const toCenter = new THREE.Vector3(-px, 0, -pz);
      if (toCenter.lengthSq() < 0.01) toCenter.set(0, 0, 1);
      toCenter.normalize();
      targetPos.current.set(px + toCenter.x * 4.4, 2.55, pz + toCenter.z * 4.4);
      targetLookAt.current.set(px, 1.95, pz);
      targetOffset.current = { x: 0, y: 0 };
      return;
    }

    const wing = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];
    targetPos.current.set(...wing.cameraPosition);
    targetLookAt.current.set(...wing.cameraTarget);
    targetOffset.current = { x: 0, y: 0 };

    if ((introComplete || reducedMotion) && activeWing === 'home' && !hasSnappedIntro.current) {
      hasSnappedIntro.current = true;
      if (reducedMotion) {
        currentPos.current.copy(targetPos.current);
        currentLookAt.current.copy(targetLookAt.current);
        camera.position.copy(currentPos.current);
        camera.lookAt(currentLookAt.current);
      }
    }
  }, [activeWing, selectedExhibit, introComplete, reducedMotion, camera]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging.current = true;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -2;
      triggerFirstPointerImpulse(nx, ny);
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -2;
      triggerFirstPointerImpulse(nx, ny);

      if (isDragging.current) {
        const dx = (e.clientX - lastPointer.current.x) / Math.max(window.innerWidth, 1);
        const dy = (e.clientY - lastPointer.current.y) / Math.max(window.innerHeight, 1);
        lastPointer.current = { x: e.clientX, y: e.clientY };
        targetOffset.current.x = THREE.MathUtils.clamp(targetOffset.current.x - dx * 3.0, -1.8, 1.8);
        targetOffset.current.y = THREE.MathUtils.clamp(targetOffset.current.y + dy * 1.4, -0.75, 0.9);
      } else if (e.pointerType === 'mouse' && !reducedMotion) {
        targetOffset.current.x = nx * 0.4;
        targetOffset.current.y = ny * 0.18;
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
  }, [gl, reducedMotion, triggerFirstPointerImpulse]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    if (reducedMotion) {
      camera.position.copy(targetPos.current);
      camera.lookAt(targetLookAt.current);
      return;
    }

    // Slightly underdamped spring for architectural overshoot-then-settle glide
    const stiffness = introComplete ? 22 : 6.2;
    const damping = introComplete ? 8.2 : 4.6;

    const breatheX = Math.sin(t * 0.35) * 0.08;
    const breatheY = Math.cos(t * 0.45) * 0.05;

    dragOffset.current.x = THREE.MathUtils.lerp(dragOffset.current.x, targetOffset.current.x, dt * 4.2);
    dragOffset.current.y = THREE.MathUtils.lerp(dragOffset.current.y, targetOffset.current.y, dt * 4.2);

    const desiredPos = new THREE.Vector3(
      targetPos.current.x + dragOffset.current.x + breatheX,
      targetPos.current.y + dragOffset.current.y * 0.65 + breatheY,
      targetPos.current.z,
    );

    // Position spring integration
    const forceP = desiredPos.sub(currentPos.current).multiplyScalar(stiffness);
    velPos.current.add(forceP.multiplyScalar(dt));
    velPos.current.multiplyScalar(Math.exp(-damping * dt));
    currentPos.current.addScaledVector(velPos.current, dt);

    // LookAt spring integration
    const desiredLook = targetLookAt.current.clone();
    const forceL = desiredLook.sub(currentLookAt.current).multiplyScalar(stiffness * 1.1);
    velLook.current.add(forceL.multiplyScalar(dt));
    velLook.current.multiplyScalar(Math.exp(-damping * 1.05 * dt));
    currentLookAt.current.addScaledVector(velLook.current, dt);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
