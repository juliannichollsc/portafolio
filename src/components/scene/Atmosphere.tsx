import { useFrame, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import * as THREE from 'three';
import { world } from '../../animation/worldState';
import { COLORS, sharedUniforms } from './sceneKit';

/** Fog, background, global lights and the shared shader clock. */
export function Atmosphere() {
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    scene.background = new THREE.Color(COLORS.bg);
    scene.fog = new THREE.Fog(COLORS.bg, world.fogNear, world.fogFar);
    return () => {
      scene.fog = null;
      scene.background = null;
    };
  }, [scene]);

  useFrame((_, delta) => {
    if (!world.reduced) sharedUniforms.uTime.value += Math.min(delta, 0.1);
    sharedUniforms.uFogNear.value = world.fogNear;
    sharedUniforms.uFogFar.value = world.fogFar;
    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      fog.near = world.fogNear;
      fog.far = world.fogFar;
    }
  });

  return (
    <>
      <hemisphereLight args={[COLORS.indigo, COLORS.bg, 1.4]} />
      <directionalLight position={[-40, 80, 60]} intensity={0.9} color={COLORS.cyan} />
      <directionalLight position={[60, 30, -200]} intensity={0.6} color={COLORS.magenta} />
    </>
  );
}
