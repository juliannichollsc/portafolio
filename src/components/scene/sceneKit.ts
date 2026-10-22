import { useEffect, useMemo, type DependencyList } from 'react';
import * as THREE from 'three';

/** Mirrors styles/tokens.css. Semantic roles: cyan = active systems, magenta = transitions/highlights, violet = AI, amber = events. */
export const COLORS = {
  bg: '#04050c',
  midnight: '#0a1030',
  indigo: '#1b1452',
  steel: '#2a3557',
  cyan: '#2de2ff',
  magenta: '#ff3dcd',
  violet: '#9b6bff',
  amber: '#ffb347',
  white: '#e8ecf8',
} as const;

export type AccentName = 'cyan' | 'magenta' | 'violet' | 'amber' | 'white';

/** Uniforms shared by every custom shader so they follow the same fog and clock. */
export const sharedUniforms = {
  uTime: { value: 0 },
  uFogColor: { value: new THREE.Color(COLORS.bg) },
  uFogNear: { value: 60 },
  uFogFar: { value: 420 },
};

export const FOG_GLSL = /* glsl */ `
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  vec3 applyFog(vec3 color, float depth) {
    return mix(color, uFogColor, smoothstep(uFogNear, uFogFar, depth));
  }
`;

export const HASH_GLSL = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
`;

/** Deterministic PRNG: the world is identical on every visit and every reload. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Disposable = { dispose: () => void };

function disposeDeep(value: unknown, seen = new Set<unknown>()): void {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  if (value instanceof THREE.Material) {
    for (const v of Object.values(value)) if (v instanceof THREE.Texture) v.dispose();
    value.dispose();
    return;
  }
  if (value instanceof THREE.BufferGeometry || value instanceof THREE.Texture) {
    (value as Disposable).dispose();
    return;
  }
  if (value instanceof THREE.InstancedMesh) {
    value.dispose(); // frees instance attribute buffers; geometry/material are disposed separately
    return;
  }
  if (value instanceof THREE.Object3D) return; // owned by the scene graph
  for (const v of Object.values(value as Record<string, unknown>)) disposeDeep(v, seen);
}

/**
 * Memoizes GPU resources (geometries, materials, textures — nested in objects
 * or arrays) and disposes them when the component unmounts or deps change.
 */
export function useDisposables<T>(factory: () => T, deps: DependencyList): T {
  // A generic resource hook: callers pass their own deps, exactly like useMemo.
  // eslint-disable-next-line react-hooks/use-memo, react-hooks/exhaustive-deps
  const value = useMemo(factory, deps);
  useEffect(() => () => disposeDeep(value), [value]);
  return value;
}

/* ---------- Materials ---------- */

export const glowLineMaterial = (color: string, opacity = 1) =>
  new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

export const glowMaterial = (color: string, opacity = 1) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

/** Dark architectural surface that still catches the scene lights. */
export const structureMaterial = (color: string = COLORS.midnight) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.5, emissive: COLORS.bg });

/* ---------- Geometry helpers ---------- */

export function arcPoints(a: THREE.Vector3, b: THREE.Vector3, lift: number, segments = 40): THREE.Vector3[] {
  const mid = a.clone().lerp(b, 0.5);
  mid.y += lift;
  return new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(segments);
}

export const lineGeometry = (points: THREE.Vector3[]) => new THREE.BufferGeometry().setFromPoints(points);

/** Reveals a polyline from its start: draws `fraction` of its vertices. */
export function setLineReveal(geometry: THREE.BufferGeometry, fraction: number): void {
  const count = geometry.getAttribute('position').count;
  geometry.setDrawRange(0, Math.max(0, Math.round(count * Math.min(1, Math.max(0, fraction)))));
}

/* ---------- Text labels (decorative, aria-hidden canvas) ---------- */

export interface LabelOptions {
  color?: string;
  /** Draw technical bracket corners around the text. */
  frame?: boolean;
  weight?: number;
}

export interface LabelResource {
  material: THREE.SpriteMaterial;
  aspect: number;
}

export function createLabel(text: string, { color = COLORS.white, frame = false, weight = 600 }: LabelOptions = {}): LabelResource {
  const fontSize = 56;
  const pad = frame ? 34 : 14;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = `${weight} ${fontSize}px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace`;
  let width = text.length * fontSize * 0.62;
  if (ctx) {
    ctx.font = font;
    width = ctx.measureText(text).width + text.length * 4;
  }
  canvas.width = Math.ceil(width + pad * 2);
  canvas.height = fontSize + pad * 2;
  if (ctx) {
    ctx.font = font;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '4px';
    ctx.fillText(text, pad, canvas.height / 2 + 2);
    if (frame) {
      const c = 14;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      const w = canvas.width - 3;
      const h = canvas.height - 3;
      ctx.beginPath();
      for (const [x, y, dx, dy] of [
        [1.5, 1.5, 1, 1],
        [w, 1.5, -1, 1],
        [1.5, h, 1, -1],
        [w, h, -1, -1],
      ] as const) {
        ctx.moveTo(x + dx * c, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * c);
      }
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  return { material, aspect: canvas.width / canvas.height };
}
