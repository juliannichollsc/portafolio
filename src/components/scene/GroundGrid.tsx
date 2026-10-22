import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { world } from '../../animation/worldState';
import { COLORS, FOG_GLSL, sharedUniforms, useDisposables } from './sceneKit';

const vertexShader = /* glsl */ `
  varying vec3 vWorld;
  varying float vDepth;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vec4 mv = viewMatrix * w;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  ${FOG_GLSL}
  uniform float uGrid;
  uniform vec3 uBase;
  uniform vec3 uNear;
  uniform vec3 uFar;
  varying vec3 vWorld;
  varying float vDepth;

  float gridLine(vec2 p, float size, float width) {
    vec2 q = p / size;
    vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
    return 1.0 - min(min(g.x, g.y) / width, 1.0);
  }

  void main() {
    float minor = gridLine(vWorld.xz, 4.0, 1.0) * 0.28;
    float major = gridLine(vWorld.xz, 20.0, 1.3);
    float fade = 1.0 - smoothstep(40.0, 360.0, vDepth);
    vec3 tint = mix(uNear, uFar, smoothstep(30.0, 260.0, vDepth));
    vec3 color = uBase + tint * (minor + major) * uGrid * fade * 0.55;
    gl_FragColor = vec4(applyFog(color, vDepth), 1.0);
  }
`;

/** Infinite-feeling perspective grid. Lines are computed in world space, so the plane can follow the camera. */
export function GroundGrid() {
  const mesh = useRef<THREE.Mesh>(null);
  const res = useDisposables(
    () => ({
      geometry: new THREE.PlaneGeometry(3200, 3200, 1, 1).rotateX(-Math.PI / 2),
      material: new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          ...sharedUniforms,
          uGrid: { value: 1 },
          uBase: { value: new THREE.Color(COLORS.bg) },
          uNear: { value: new THREE.Color(COLORS.cyan) },
          uFar: { value: new THREE.Color(COLORS.magenta) },
        },
      }),
    }),
    [],
  );

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    m.position.set(Math.round(world.px / 20) * 20, 0, Math.round(world.pz / 20) * 20 - 600);
    res.material.uniforms.uGrid!.value = world.grid;
  });

  return <mesh ref={mesh} geometry={res.geometry} material={res.material} renderOrder={-2} />;
}
