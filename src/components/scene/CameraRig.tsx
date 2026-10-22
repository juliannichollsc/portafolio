import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { world } from '../../animation/worldState';

const VIEW_SHIFT_MIN_WIDTH = 900;

/**
 * Applies the timeline-owned camera state. The only extra input is a small,
 * damped pointer parallax on fine-pointer devices, which never changes where
 * the camera is in the narrative.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const target = useRef(new THREE.Vector3());
  const lastShift = useRef<number | null>(null);

  useEffect(() => {
    if (!window.matchMedia?.('(pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    lastShift.current = null; // re-apply the view offset after a resize
  }, [size.width, size.height]);

  useFrame((_, delta) => {
    const p = pointer.current;
    if (world.reduced) {
      p.sx = p.sy = 0;
    } else {
      const k = 1 - Math.exp(-delta * 2.5);
      p.sx += (p.x - p.sx) * k;
      p.sy += (p.y - p.sy) * k;
      if (Math.abs(p.x - p.sx) > 0.002 || Math.abs(p.y - p.sy) > 0.002) world.invalidate();
    }
    camera.position.set(world.px + p.sx * 1.4, world.py - p.sy * 0.8, world.pz);
    camera.lookAt(target.current.set(world.tx, world.ty, world.tz));

    const shift = size.width >= VIEW_SHIFT_MIN_WIDTH ? Math.round(world.viewShift * 1000) / 1000 : 0;
    if (shift !== lastShift.current) {
      lastShift.current = shift;
      if (shift === 0) camera.clearViewOffset();
      else camera.setViewOffset(size.width, size.height, -shift * size.width, 0, size.width, size.height);
    }
  });

  return null;
}
