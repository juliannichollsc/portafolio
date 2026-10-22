import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { stepCounts } from '../../../animation/animationConfig';
import { smoothstep, stepReveal, world, zoneVisible } from '../../../animation/worldState';
import { domains } from '../../../content/navigation';
import { Label } from '../Label';
import {
  arcPoints,
  COLORS,
  createLabel,
  FOG_GLSL,
  glowLineMaterial,
  glowMaterial,
  HASH_GLSL,
  lineGeometry,
  seededRandom,
  setLineReveal,
  sharedUniforms,
  structureMaterial,
  useDisposables,
} from '../sceneKit';

const BOOT = 0;
const IDENTITY = 1;

const towerVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vColor;
  varying float vLocalY;
  varying float vHeight;
  varying float vSeed;
  varying float vDepth;
  void main() {
    mat4 im = instanceMatrix;
    vec4 w = modelMatrix * im * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix * im) * normal);
    vColor = instanceColor;
    vLocalY = position.y;
    vHeight = length(im[1].xyz);
    vSeed = fract(sin(dot(im[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
    vec4 mv = viewMatrix * w;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const towerFragment = /* glsl */ `
  ${FOG_GLSL}
  ${HASH_GLSL}
  uniform float uLit;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vColor;
  varying float vLocalY;
  varying float vHeight;
  varying float vSeed;
  varying float vDepth;
  void main() {
    vec3 n = normalize(vNormalW);
    float wall = 1.0 - step(0.5, abs(n.y));
    vec2 uv = abs(n.x) > 0.5 ? vWorld.zy : vWorld.xy;
    vec2 cell = uv / vec2(1.6, 2.4);
    vec2 f = fract(cell);
    vec2 id = floor(cell);
    float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.3, f.y) * step(f.y, 0.72);
    float h = hash21(id + vSeed * 91.0);
    float lit = step(h, 0.1 + 0.42 * uLit) * wall * step(2.0, vWorld.y);
    float heightTint = clamp(vWorld.y / 90.0, 0.0, 1.0);
    vec3 base = mix(vec3(0.012, 0.016, 0.04), vec3(0.05, 0.055, 0.12), heightTint);
    vec3 color = base + win * lit * vColor * (0.45 + 0.55 * h);
    float crown = wall * smoothstep(1.0 - 0.9 / vHeight, 1.0, vLocalY);
    color += crown * vColor * (0.35 + 0.5 * uLit);
    gl_FragColor = vec4(applyFog(color, vDepth), 1.0);
  }
`;

interface Landmark {
  pos: THREE.Vector3;
  height: number;
  color: string;
}

const ACCENT: Record<string, string> = {
  cyan: COLORS.cyan,
  magenta: COLORS.magenta,
  violet: COLORS.violet,
  amber: COLORS.amber,
  white: COLORS.white,
};

const LANDMARK_LAYOUT: [x: number, z: number, height: number][] = [
  [-22, -150, 58],
  [18, -138, 64],
  [-14, -184, 72],
  [36, -166, 66],
  [20, -208, 80],
];

const landmarks: Landmark[] = domains.map((d, i) => {
  const [x, z, height] = LANDMARK_LAYOUT[i % LANDMARK_LAYOUT.length]!;
  return { pos: new THREE.Vector3(x, 0, z), height, color: ACCENT[d.accent] ?? COLORS.cyan };
});

const nearLandmark = (x: number, z: number) => landmarks.some((l) => Math.hypot(l.pos.x - x, l.pos.z - z) < 11);

/**
 * The city: generic towers (one instanced draw call), the avenue that leads to
 * the horizon, and five landmark towers — one per engineering domain — that
 * link up as the visitor reads the identity section.
 */
export function CityDistrict({ towers }: { towers: number }) {
  const group = useRef<THREE.Group>(null);

  const city = useDisposables(() => {
    const rand = seededRandom(2026);
    const geometry = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const material = new THREE.ShaderMaterial({
      vertexShader: towerVertex,
      fragmentShader: towerFragment,
      uniforms: { ...sharedUniforms, uLit: { value: 0 } },
    });
    const mesh = new THREE.InstancedMesh(geometry, material, towers);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const palette = [COLORS.cyan, COLORS.cyan, COLORS.cyan, COLORS.magenta, COLORS.violet, COLORS.white, COLORS.amber].map(
      (c) => new THREE.Color(c),
    );
    let placed = 0;
    let guard = 0;
    while (placed < towers && guard++ < towers * 20) {
      const side = rand() < 0.5 ? -1 : 1;
      const x = side * (28 + Math.pow(rand(), 0.9) * 150);
      const z = -24 - rand() * 250;
      if (nearLandmark(x, z)) continue;
      const nearAvenue = 1 - Math.min(1, (Math.abs(x) - 28) / 120);
      const h = 8 + Math.pow(rand(), 2.1) * 62 * (0.55 + nearAvenue * 0.7);
      const w = 4 + rand() * 4.5;
      const d = 4 + rand() * 4.5;
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(w, h, d));
      mesh.setMatrixAt(placed, m);
      mesh.setColorAt(placed, palette[Math.floor(rand() * palette.length)]!);
      placed++;
    }
    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    return { geometry, material, mesh };
  }, [towers]);

  const marks = useDisposables(() => {
    const body = structureMaterial(COLORS.midnight);
    const geometry = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const beacon = new THREE.OctahedronGeometry(1.6, 0);
    const ring = new THREE.TorusGeometry(5.2, 0.12, 6, 48).rotateX(Math.PI / 2);
    const items = landmarks.map((l) => ({
      ringMaterial: glowMaterial(l.color, 0),
      beaconMaterial: glowMaterial(l.color, 0.6),
      edgeMaterial: glowLineMaterial(l.color, 0.25),
      edges: new THREE.EdgesGeometry(new THREE.BoxGeometry(7, l.height, 7).translate(0, l.height / 2, 0)),
    }));
    const links = landmarks.slice(1).map((l, i) => {
      const a = landmarks[i]!;
      return {
        geometry: lineGeometry(arcPoints(a.pos.clone().setY(a.height + 4), l.pos.clone().setY(l.height + 4), 10)),
        material: glowLineMaterial(l.color, 0.9),
      };
    });
    const labels = domains.map((d, i) => createLabel(d.id.toUpperCase(), { color: landmarks[i]!.color, frame: true }));
    return { body, geometry, beacon, ring, items, links, labels };
  }, []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const t = world.time;
    g.visible = zoneVisible(t, BOOT) || zoneVisible(t, IDENTITY);
    if (!g.visible) return;

    // Boot: the city comes online as the visitor starts scrolling.
    city.material.uniforms.uLit!.value = smoothstep(-0.05, 0.9, t);

    const n = stepCounts.identity;
    const pulse = world.reduced ? 1 : 0.8 + 0.2 * Math.sin(sharedUniforms.uTime.value * 2.4);
    marks.items.forEach((item, i) => {
      const r = world.reduced && Math.round(t) === IDENTITY ? 1 : stepReveal(t, IDENTITY, n, i);
      item.ringMaterial.opacity = r * 0.9 * pulse;
      item.beaconMaterial.opacity = 0.35 + r * 0.65;
      item.edgeMaterial.opacity = 0.18 + r * 0.6;
      marks.labels[i]!.material.opacity = smoothstep(0.4, 0.95, t) * (0.35 + r * 0.65);
    });
    marks.links.forEach((link, i) => setLineReveal(link.geometry, stepReveal(t, IDENTITY, n, i + 1)));
  });

  return (
    <group ref={group}>
      <primitive object={city.mesh} />
      {landmarks.map((l, i) => {
        const item = marks.items[i]!;
        return (
          <group key={domains[i]!.id} position={l.pos}>
            <mesh geometry={marks.geometry} material={marks.body} scale={[7, l.height, 7]} />
            <lineSegments geometry={item.edges} material={item.edgeMaterial} />
            <mesh geometry={marks.beacon} material={item.beaconMaterial} position={[0, l.height + 4, 0]} />
            <mesh geometry={marks.ring} material={item.ringMaterial} position={[0, l.height * 0.72, 0]} />
            <Label resource={marks.labels[i]!} height={2.6} position={[0, l.height + 9, 0]} />
          </group>
        );
      })}
      {marks.links.map((link, i) => (
        <threeLine key={i} geometry={link.geometry} material={link.material} />
      ))}
    </group>
  );
}
