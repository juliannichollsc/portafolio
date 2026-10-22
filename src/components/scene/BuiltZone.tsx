import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { world, zoneVisible } from '../../animation/worldState';
import { sharedUniforms } from './sceneKit';
import type { Zone } from './zoneBuilder';

interface BuiltZoneProps {
  build: () => Zone;
  /** Section index that owns this zone; used to cull it when the camera is far away. */
  section: number;
}

export function BuiltZone({ build, section }: BuiltZoneProps) {
  const zone = useMemo(() => build(), [build]);

  useEffect(
    () => () => {
      zone.resources.forEach((r) => r.dispose());
    },
    [zone],
  );

  useFrame(() => {
    const visible = zoneVisible(world.time, section);
    zone.root.visible = visible;
    if (visible) zone.update({ time: world.time, clock: sharedUniforms.uTime.value, reduced: world.reduced });
  });

  return <primitive object={zone.root} />;
}
