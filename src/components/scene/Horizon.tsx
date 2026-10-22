import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { world } from '../../animation/worldState';
import { COLORS, useDisposables } from './sceneKit';

const SUN_DISTANCE = 980;

const sunFragment = /* glsl */ `
  uniform float uIntensity;
  uniform vec3 uTop;
  uniform vec3 uBottom;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p);
    float disc = smoothstep(0.5, 0.49, r);
    // Retro horizontal cuts that thicken toward the bottom of the disc.
    float y = vUv.y;
    float band = step(0.5, fract(y * 16.0 + 0.25)) ;
    float cut = mix(1.0, band, smoothstep(0.52, 0.18, y));
    vec3 color = mix(uBottom, uTop, smoothstep(0.1, 0.9, y));
    float halo = smoothstep(0.5, 0.0, r) * 0.25;
    float a = (disc * cut + halo) * uIntensity;
    gl_FragColor = vec4(color * a, a);
  }
`;

const glowFragment = /* glsl */ `
  uniform float uIntensity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float a = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
    a *= smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
    a *= 0.35 * uIntensity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

const uvVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Distant sun and horizon glow. Travels with the camera so it is always "at the horizon". */
export function Horizon() {
  const group = useRef<THREE.Group>(null);
  const res = useDisposables(() => {
    const base = { vertexShader: uvVertex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending };
    return {
      sunGeometry: new THREE.PlaneGeometry(300, 300),
      glowGeometry: new THREE.PlaneGeometry(2600, 260),
      sun: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: sunFragment,
        uniforms: {
          uIntensity: { value: 1 },
          uTop: { value: new THREE.Color(COLORS.amber).lerp(new THREE.Color(COLORS.magenta), 0.35) },
          uBottom: { value: new THREE.Color(COLORS.magenta).lerp(new THREE.Color(COLORS.violet), 0.4) },
        },
      }),
      glow: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: glowFragment,
        uniforms: { uIntensity: { value: 1 }, uColor: { value: new THREE.Color(COLORS.magenta).lerp(new THREE.Color(COLORS.violet), 0.5) } },
      }),
    };
  }, []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    g.position.set(world.px, 0, world.pz - SUN_DISTANCE);
    g.visible = world.sun > 0.01;
    res.sun.uniforms.uIntensity!.value = world.sun;
    res.glow.uniforms.uIntensity!.value = 0.4 + world.sun * 0.6;
  });

  return (
    <group ref={group}>
      <mesh geometry={res.glowGeometry} material={res.glow} position={[0, 30, -20]} renderOrder={-3} />
      <mesh geometry={res.sunGeometry} material={res.sun} position={[0, 95, 0]} renderOrder={-3} />
    </group>
  );
}
