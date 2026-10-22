import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { COLORS, FOG_GLSL, seededRandom, sharedUniforms, useDisposables } from './sceneKit';

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vDepth;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float t = uTime * 0.18 + aSeed * 6.2831;
    p.x += sin(t) * 1.6;
    p.y += cos(t * 0.8) * 1.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    vColor = aColor;
    vAlpha = 0.55 + 0.45 * sin(uTime * 0.9 + aSeed * 40.0);
    gl_PointSize = clamp((1.0 + aSeed * 2.2) * uPixelRatio * 160.0 / vDepth, 0.0, 6.0 * uPixelRatio);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  ${FOG_GLSL}
  varying vec3 vColor;
  varying float vDepth;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha * smoothstep(2.0, 12.0, vDepth);
    a *= 1.0 - smoothstep(uFogNear, uFogFar, vDepth);
    gl_FragColor = vec4(vColor * a, a);
  }
`;

/** Drifting data motes along the whole journey. Count adapts to the device tier. */
export function ParticleField({ count }: { count: number }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const res = useDisposables(() => {
    const rand = seededRandom(7);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const palette = [COLORS.cyan, COLORS.cyan, COLORS.white, COLORS.magenta, COLORS.violet].map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 340;
      positions[i * 3 + 1] = 1 + Math.pow(rand(), 1.6) * 110;
      positions[i * 3 + 2] = 120 - rand() * 1700;
      const c = palette[Math.floor(rand() * palette.length)]!;
      colors.set([c.r, c.g, c.b], i * 3);
      seeds[i] = rand();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...sharedUniforms, uPixelRatio: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material };
  }, [count]);

  useFrame(() => {
    res.material.uniforms.uPixelRatio!.value = dpr;
  });

  return <points geometry={res.geometry} material={res.material} frustumCulled={false} />;
}
