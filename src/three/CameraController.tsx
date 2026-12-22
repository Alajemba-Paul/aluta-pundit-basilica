import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WINGS } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';

/** True when the last pointer gesture moved enough to count as a look-around, not a tap. */
let orbitDragged = false;

export function consumeOrbitDrag(): boolean {
  const dragged = orbitDragged;
  orbitDragged = false;
  return dragged;
}

const PITCH_MIN = -0.62;
const PITCH_MAX = 0.72;
const ZOOM_MIN = 0.42;
const ZOOM_MAX = 1.85;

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

  const yaw = useRef(0);
  const pitch = useRef(0);
  const zoom = useRef(1);
  const yawVel = useRef(0);
  const pitchVel = useRef(0);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastSingle = useRef({ x: 0, y: 0 });
  const lastPinch = useRef(0);
  const movedPx = useRef(0);
  const hasSnappedIntro = useRef(false);

  const offset = useRef(new THREE.Vector3());
  const spherical = useRef(new THREE.Spherical());

  useEffect(() => {
    yaw.current = 0;
    pitch.current = 0;
    zoom.current = 1;
    yawVel.current = 0;
    pitchVel.current = 0;

    if (selectedExhibit) {
      const [px, , pz] = selectedExhibit.pedestalPosition;
      const toCenter = new THREE.Vector3(-px, 0, -pz);
      if (toCenter.lengthSq() < 0.01) toCenter.set(0, 0, 1);
      toCenter.normalize();
      targetPos.current.set(px + toCenter.x * 4.4, 2.55, pz + toCenter.z * 4.4);
      targetLookAt.current.set(px, 1.95, pz);
      return;
    }

    const wing = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];
    targetPos.current.set(...wing.cameraPosition);
    targetLookAt.current.set(...wing.cameraTarget);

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
    dom.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      lastSingle.current = { x: e.clientX, y: e.clientY };
      movedPx.current = 0;
      orbitDragged = false;
      dom.setPointerCapture?.(e.pointerId);
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -2;
      triggerFirstPointerImpulse(nx, ny);
      if (pointers.current.size === 2) {
        const pts = [...pointers.current.values()];
        lastPinch.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -2;
      triggerFirstPointerImpulse(nx, ny);

      if (!pointers.current.has(e.pointerId)) return;

      const prev = pointers.current.get(e.pointerId)!;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.current.size >= 2) {
        const pts = [...pointers.current.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinch.current > 8) {
          const ratio = dist / lastPinch.current;
          zoom.current = THREE.MathUtils.clamp(zoom.current / ratio, ZOOM_MIN, ZOOM_MAX);
        }
        lastPinch.current = dist;
        movedPx.current += 12;
        orbitDragged = true;
        return;
      }

      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      movedPx.current += Math.hypot(dx, dy);
      if (movedPx.current > 8) orbitDragged = true;

      // Full 360° yaw. Pitch stays human so the floor and dome stay readable.
      yaw.current -= dx * 0.011;
      pitch.current = THREE.MathUtils.clamp(pitch.current - dy * 0.0075, PITCH_MIN, PITCH_MAX);
      yawVel.current = -dx * 0.011;
      pitchVel.current = THREE.MathUtils.clamp(-dy * 0.0075, -0.04, 0.04);
      lastSingle.current = { x: e.clientX, y: e.clientY };
    };

    const endPointer = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size < 2) lastPinch.current = 0;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const next = zoom.current * (e.deltaY > 0 ? 1.08 : 0.92);
      zoom.current = THREE.MathUtils.clamp(next, ZOOM_MIN, ZOOM_MAX);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endPointer);
      window.removeEventListener('pointercancel', endPointer);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl, reducedMotion, triggerFirstPointerImpulse]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (pointers.current.size === 0 && (Math.abs(yawVel.current) > 0.0002 || Math.abs(pitchVel.current) > 0.0002)) {
      yaw.current += yawVel.current;
      pitch.current = THREE.MathUtils.clamp(pitch.current + pitchVel.current, PITCH_MIN, PITCH_MAX);
      const decay = Math.exp(-6.5 * dt);
      yawVel.current *= decay;
      pitchVel.current *= decay;
    }

    offset.current.copy(targetPos.current).sub(targetLookAt.current);
    spherical.current.setFromVector3(offset.current);
    spherical.current.theta += yaw.current;
    spherical.current.phi = THREE.MathUtils.clamp(
      spherical.current.phi - pitch.current,
      0.28,
      Math.PI - 0.22,
    );
    spherical.current.radius = THREE.MathUtils.clamp(
      spherical.current.radius * zoom.current,
      2.2,
      28,
    );
    offset.current.setFromSpherical(spherical.current);

    const desiredPos = targetLookAt.current.clone().add(offset.current);
    const desiredLook = targetLookAt.current.clone();
    // Look a little with the orbit so a spin actually surveys the hall, not just slides sideways.
    desiredLook.x += Math.sin(yaw.current) * 0.35;
    desiredLook.y += pitch.current * 0.45;

    if (reducedMotion) {
      camera.position.copy(desiredPos);
      camera.lookAt(desiredLook);
      currentPos.current.copy(desiredPos);
      currentLookAt.current.copy(desiredLook);
      return;
    }

    const stiffness = introComplete ? 18 : 6.2;
    const damping = introComplete ? 9.4 : 4.6;

    const forceP = desiredPos.sub(currentPos.current).multiplyScalar(stiffness);
    velPos.current.add(forceP.multiplyScalar(dt));
    velPos.current.multiplyScalar(Math.exp(-damping * dt));
    currentPos.current.addScaledVector(velPos.current, dt);

    const forceL = desiredLook.sub(currentLookAt.current).multiplyScalar(stiffness * 1.15);
    velLook.current.add(forceL.multiplyScalar(dt));
    velLook.current.multiplyScalar(Math.exp(-damping * 1.05 * dt));
    currentLookAt.current.addScaledVector(velLook.current, dt);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
