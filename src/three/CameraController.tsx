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

  const initialPos = WINGS[0].cameraPosition;
  const initialLook = WINGS[0].cameraTarget;

  const currentPos = useRef(new THREE.Vector3(...initialPos));
  const currentLookAt = useRef(new THREE.Vector3(...initialLook));
  const targetPos = useRef(new THREE.Vector3(...initialPos));
  const targetLookAt = useRef(new THREE.Vector3(...initialLook));

  const yaw = useRef(0);
  const pitch = useRef(0);
  const zoom = useRef(1);
  const yawVel = useRef(0);
  const pitchVel = useRef(0);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastPinch = useRef(0);
  const movedPx = useRef(0);

  const offset = useRef(new THREE.Vector3());
  const spherical = useRef(new THREE.Spherical());
  const savedBeforeExhibit = useRef<{ pos: THREE.Vector3; look: THREE.Vector3 } | null>(null);

  useEffect(() => {
    yaw.current = 0;
    pitch.current = 0;
    zoom.current = 1;
    yawVel.current = 0;
    pitchVel.current = 0;

    if (selectedExhibit) {
      if (!savedBeforeExhibit.current) {
        savedBeforeExhibit.current = {
          pos: targetPos.current.clone(),
          look: targetLookAt.current.clone(),
        };
      }
      const [px, , pz] = selectedExhibit.pedestalPosition;
      const toCenter = new THREE.Vector3(-px, 0, -pz);
      if (toCenter.lengthSq() < 0.01) toCenter.set(0, 0, 1);
      toCenter.normalize();
      targetPos.current.set(px + toCenter.x * 4.4, 2.55, pz + toCenter.z * 4.4);
      targetLookAt.current.set(px, 1.95, pz);
    } else if (savedBeforeExhibit.current) {
      // Closing drawer returns to the exact same camera before opening
      targetPos.current.copy(savedBeforeExhibit.current.pos);
      targetLookAt.current.copy(savedBeforeExhibit.current.look);
      savedBeforeExhibit.current = null;
    } else {
      const wing = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];
      targetPos.current.set(...wing.cameraPosition);
      targetLookAt.current.set(...wing.cameraTarget);
    }

    if (reducedMotion) {
      currentPos.current.copy(targetPos.current);
      currentLookAt.current.copy(targetLookAt.current);
      camera.position.copy(currentPos.current);
      camera.lookAt(currentLookAt.current);
    }
  }, [activeWing, selectedExhibit, reducedMotion, camera]);

  useEffect(() => {
    const dom = gl.domElement;
    dom.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      movedPx.current = 0;
      orbitDragged = false;
      dom.setPointerCapture?.(e.pointerId);
      if (pointers.current.size === 2) {
        const pts = [...pointers.current.values()];
        lastPinch.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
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

      yaw.current -= dx * 0.011;
      pitch.current = THREE.MathUtils.clamp(pitch.current - dy * 0.0075, PITCH_MIN, PITCH_MAX);
      yawVel.current = -dx * 0.011;
      pitchVel.current = THREE.MathUtils.clamp(-dy * 0.0075, -0.04, 0.04);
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
  }, [gl]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (
      pointers.current.size === 0 &&
      (Math.abs(yawVel.current) > 0.0002 || Math.abs(pitchVel.current) > 0.0002)
    ) {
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
    desiredLook.x += Math.sin(yaw.current) * 0.35;
    desiredLook.y += pitch.current * 0.45;

    if (reducedMotion) {
      camera.position.copy(desiredPos);
      camera.lookAt(desiredLook);
      currentPos.current.copy(desiredPos);
      currentLookAt.current.copy(desiredLook);
      return;
    }

    // Smooth interruptible ease-out glide (no overshoot, never takes over pointer)
    const alpha = 1 - Math.exp(-6.5 * dt);
    currentPos.current.lerp(desiredPos, alpha);
    currentLookAt.current.lerp(desiredLook, alpha);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
