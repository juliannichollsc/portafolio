import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { stepCounts, ZONES } from '../../../animation/animationConfig';
import { smoothstep, stepPosition, world, zoneVisible } from '../../../animation/worldState';
import { experience } from '../../../content/experience';
import { Label } from '../Label';
import { COLORS, createLabel, FOG_GLSL, glowMaterial, sharedUniforms, useDisposables } from '../sceneKit';

const CAREER = 2;
const ROAD_START = -220;
const ROAD_END = -560;

const roadVertex = /* glsl */ `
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

const roadFragment = /* glsl */ `
  ${FOG_GLSL}
  uniform float uTime;
  uniform float uPower;
  uniform vec3 uCyan;
  uniform vec3 uMagenta;
  varying vec3 vWorld;
  varying float vDepth;
  float band(float x, float c, float w) { return smoothstep(w, 0.0, abs(x - c)); }
  void main() {
    float x = vWorld.x;
    vec3 color = vec3(0.01, 0.012, 0.03);
    color += uCyan * (band(x, -8.6, 0.18) + band(x, 8.6, 0.18)) * 0.9;
    float dash = step(0.55, fract(vWorld.z / 6.0));
    color += uMagenta * band(x, 0.0, 0.12) * dash * 0.7;
    // Light trails: one lane each way.
    float s1 = smoothstep(0.82, 1.0, fract(vWorld.z * 0.018 + uTime * 0.55));
    float s2 = smoothstep(0.82, 1.0, fract(-vWorld.z * 0.021 + uTime * 0.4 + 0.37));
    color += uMagenta * band(x, -4.2, 0.5) * s1 * 0.9;
    color += uCyan * band(x, 4.2, 0.5) * s2 * 0.8;
    gl_FragColor = vec4(applyFog(color * uPower, vDepth), 1.0);
  }
`;

const BASE = new THREE.Color(COLORS.steel);
const ACTIVE = new THREE.Color(COLORS.magenta);
const PASSED = new THREE.Color(COLORS.cyan);

export const gateZ = (k: number) => ZONES.career.firstGateZ - k * ZONES.career.gateSpacing;

/** The career highway: one gate per real role, oldest first. */
export function CareerHighway() {
  const group = useRef<THREE.Group>(null);
  const res = useDisposables(() => {
    const length = ROAD_START - ROAD_END;
    const road = new THREE.PlaneGeometry(18, length).rotateX(-Math.PI / 2).translate(0, 0.03, (ROAD_START + ROAD_END) / 2);
    const roadMaterial = new THREE.ShaderMaterial({
      vertexShader: roadVertex,
      fragmentShader: roadFragment,
      uniforms: {
        ...sharedUniforms,
        uPower: { value: 1 },
        uCyan: { value: new THREE.Color(COLORS.cyan) },
        uMagenta: { value: new THREE.Color(COLORS.magenta) },
      },
    });
    const outer = new THREE.Shape();
    outer.moveTo(-10, 0).lineTo(10, 0).lineTo(10, 13).lineTo(-10, 13).lineTo(-10, 0);
    const hole = new THREE.Path();
    hole.moveTo(-9.4, 0.6).lineTo(-9.4, 12.4).lineTo(9.4, 12.4).lineTo(9.4, 0.6).lineTo(-9.4, 0.6);
    outer.holes.push(hole);
    const frame = new THREE.ShapeGeometry(outer);
    const gates = experience.map((e) => ({
      material: glowMaterial(COLORS.cyan, 0.3),
      year: createLabel(e.start.slice(0, 4), { color: COLORS.white }),
      code: createLabel(e.gateLabel, { color: COLORS.cyan, frame: true }),
    }));
    return { road, roadMaterial, frame, gates };
  }, []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const t = world.time;
    g.visible = zoneVisible(t, CAREER);
    if (!g.visible) return;
    res.roadMaterial.uniforms.uPower!.value = 0.35 + 0.65 * smoothstep(1.4, 2.05, t);
    const pos = stepPosition(t, CAREER, stepCounts.career);
    res.gates.forEach((gate, k) => {
      const focus = 1 - smoothstep(0, 1.1, Math.abs(pos - k));
      const m = gate.material;
      m.color.copy(pos > k + 0.5 ? PASSED : BASE).lerp(ACTIVE, focus);
      m.opacity = 0.35 + focus * 0.65;
      gate.year.material.opacity = 0.35 + focus * 0.65;
      gate.code.material.opacity = 0.25 + focus * 0.75;
    });
  });

  return (
    <group ref={group}>
      <mesh geometry={res.road} material={res.roadMaterial} />
      {res.gates.map((gate, k) => (
        <group key={experience[k]!.id} position={[0, 0, gateZ(k)]}>
          <mesh geometry={res.frame} material={gate.material} />
          <Label resource={gate.year} height={1.9} position={[0, 14.8, 0]} />
          <Label resource={gate.code} height={1.3} position={[-7.6, 11.4, 0]} />
        </group>
      ))}
    </group>
  );
}
