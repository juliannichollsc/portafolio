import * as THREE from 'three';
import { stepCounts, ZONES } from '../../../animation/animationConfig';
import { smoothstep, stepPosition, stepReveal, zonePresence } from '../../../animation/worldState';
import { arcPoints, COLORS, FOG_GLSL, glowLineMaterial, glowMaterial, HASH_GLSL, setLineReveal, sharedUniforms, structureMaterial } from '../sceneKit';
import { fade, ZoneBuilder, type Zone } from '../zoneBuilder';

const MOBILE = 4;

const depthVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vec4 mv = viewMatrix * w;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const mapFragment = /* glsl */ `
  ${FOG_GLSL}
  ${HASH_GLSL}
  uniform float uPower;
  uniform vec3 uCyan;
  uniform vec3 uViolet;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vDepth;
  void main() {
    vec2 p = vWorld.xz;
    vec2 block = floor(p / 9.0);
    vec2 f = fract(p / 9.0);
    float street = 1.0 - step(0.08, f.x) * step(f.x, 0.92) * step(0.08, f.y) * step(f.y, 0.92);
    float avenue = smoothstep(0.95, 1.0, abs(fract(p.x / 45.0) - 0.5) * 2.0);
    float h = hash21(block);
    vec3 color = vec3(0.012, 0.016, 0.04) + uViolet * 0.05 * step(0.7, h);
    color += uCyan * street * 0.12 + uCyan * avenue * 0.08;
    float edge = smoothstep(0.5, 0.34, length(vUv - 0.5));
    gl_FragColor = vec4(applyFog(color * uPower, vDepth), edge * uPower);
  }
`;

const screenFragment = /* glsl */ `
  uniform float uPower;
  uniform float uOffline;
  uniform float uSync;
  uniform vec3 uCyan;
  uniform vec3 uAmber;
  varying vec2 vUv;
  float rect(vec2 uv, vec2 a, vec2 b) { return step(a.x, uv.x) * step(uv.x, b.x) * step(a.y, uv.y) * step(uv.y, b.y); }
  void main() {
    vec3 accent = mix(uCyan, uAmber, uOffline);
    vec3 color = vec3(0.01, 0.018, 0.045);
    color += accent * 0.55 * rect(vUv, vec2(0.08, 0.88), vec2(0.92, 0.94));
    for (int i = 0; i < 5; i++) {
      float y = 0.74 - float(i) * 0.1;
      color += vec3(0.6, 0.7, 0.9) * 0.12 * rect(vUv, vec2(0.08, y), vec2(0.92, y + 0.065));
      color += accent * 0.5 * rect(vUv, vec2(0.1, y + 0.015), vec2(0.16, y + 0.05));
    }
    color += accent * 0.18 * rect(vUv, vec2(0.08, 0.12), vec2(0.92, 0.2));
    color += accent * 0.8 * rect(vUv, vec2(0.08, 0.06), vec2(0.08 + 0.84 * uSync, 0.08));
    gl_FragColor = vec4(color * uPower, 1.0);
  }
`;

const ROUTE: THREE.Vector3Tuple[] = [
  [-62, 0.5, 34],
  [-38, 0.5, 14],
  [-22, 0.5, -8],
  [4, 0.5, -2],
  [20, 0.5, -26],
  [44, 0.5, -18],
  [64, 0.5, -46],
];

const CAPABILITIES = ['CAMERA', 'GPS', 'FILES', 'BATTERY'];

/**
 * Mobile signal network. Steps (content/projects.ts → mobileEngineering.sequence):
 *  0 interface · 1 route · 2 offline · 3 local storage · 4 reconnect · 5 sync · 6 native capabilities
 */
export function buildMobileSignal(): Zone {
  const b = new ZoneBuilder();
  b.root.position.set(...ZONES.mobile.center);
  const n = stepCounts.mobile;

  const map = b.mesh(
    new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      vertexShader: depthVertex,
      fragmentShader: mapFragment,
      uniforms: {
        ...sharedUniforms,
        uPower: { value: 0 },
        uCyan: { value: new THREE.Color(COLORS.cyan) },
        uViolet: { value: new THREE.Color(COLORS.violet) },
      },
      transparent: true,
      depthWrite: false,
    }),
    b.root,
    [0, 0.06, 0],
  );
  const mapMat = map.material;

  // 1 — route and moving position marker
  const routeCurve = new THREE.CatmullRomCurve3(ROUTE.map((p) => new THREE.Vector3(...p)));
  const route = b.line(routeCurve.getPoints(160), glowLineMaterial(COLORS.magenta, 1));
  const marker = b.group();
  b.mesh(new THREE.ConeGeometry(1.4, 3.6, 4).rotateX(Math.PI), glowMaterial(COLORS.magenta, 1), marker, [0, 3, 0]);
  const markerRing = b.mesh(new THREE.RingGeometry(2, 2.4, 32).rotateX(-Math.PI / 2), glowMaterial(COLORS.magenta, 0.8), marker, [0, 0.2, 0]);

  // 0 — devices
  const phone = b.group(b.root, [0, 13, -6]);
  phone.rotation.x = -0.42;
  b.mesh(new THREE.BoxGeometry(7.4, 14.4, 0.7), structureMaterial(COLORS.midnight), phone);
  const phoneEdge = b.edges(new THREE.BoxGeometry(7.4, 14.4, 0.7), COLORS.cyan, 0.8, phone);
  const screen = b.mesh(
    new THREE.PlaneGeometry(6.6, 13.4),
    new THREE.ShaderMaterial({
      vertexShader: depthVertex,
      fragmentShader: screenFragment,
      uniforms: {
        uPower: { value: 0 },
        uOffline: { value: 0 },
        uSync: { value: 0 },
        uCyan: { value: new THREE.Color(COLORS.cyan) },
        uAmber: { value: new THREE.Color(COLORS.amber) },
      },
    }),
    phone,
    [0, 0, 0.37],
  );
  const screenMat = screen.material;
  const offlineLabel = b.label('OFFLINE · QUEUEING', 1.3, { color: COLORS.amber, frame: true }, b.root, [0, 23.5, -8]);
  const onlineLabel = b.label('ONLINE · SYNC', 1.3, { color: COLORS.cyan, frame: true }, b.root, [0, 23.5, -8]);

  const secondary = ([
    [-36, 8, -26, 0.5],
    [38, 9, 12, -0.6],
  ] as const).map(([x, y, z, ry]) => {
    const g = b.group(b.root, [x, y, z]);
    g.rotation.set(-0.3, ry, 0);
    g.scale.setScalar(0.7);
    b.mesh(new THREE.BoxGeometry(7.4, 14.4, 0.7), structureMaterial(COLORS.midnight), g);
    return b.edges(new THREE.BoxGeometry(7.4, 14.4, 0.7), COLORS.violet, 0.5, g);
  });

  // Signal rings around the main device
  const ringGeo = b.own(new THREE.RingGeometry(0.94, 1, 64).rotateX(-Math.PI / 2));
  const rings = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(ringGeo, b.own(glowMaterial(COLORS.cyan, 0)));
    m.position.set(0, 3, -6);
    b.root.add(m);
    return m;
  });

  // 3 — local storage
  const store = b.group(b.root, [10, 4, -2]);
  const storeMats = [0, 1, 2].map((i) => {
    const m = b.mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.9, 24), glowMaterial(COLORS.amber, 0), store, [0, i * 1.3, 0]);
    return m;
  });
  const storeLabel = b.label('SQLITE · LOCAL QUEUE', 1.1, { color: COLORS.amber }, store, [0, 5, 0]);

  // 5 — synchronization with the backend
  const server = b.group(b.root, [46, 0, -40]);
  b.mesh(new THREE.BoxGeometry(6, 22, 6).translate(0, 11, 0), structureMaterial(COLORS.midnight), server);
  const serverEdge = b.edges(new THREE.BoxGeometry(6, 22, 6).translate(0, 11, 0), COLORS.cyan, 0.4, server);
  const serverLabel = b.label('API · WEBSOCKETS', 1.3, { color: COLORS.cyan, frame: true }, server, [0, 25.5, 0]);
  const syncCurve = new THREE.CatmullRomCurve3(arcPoints(new THREE.Vector3(0, 14, -6), new THREE.Vector3(46, 22, -40), 16, 12));
  const syncLine = b.line(syncCurve.getPoints(60), glowLineMaterial(COLORS.cyan, 0));
  const packetGeo = b.own(new THREE.SphereGeometry(0.55, 10, 10));
  const packetMat = b.own(glowMaterial(COLORS.cyan, 0));
  const packets = Array.from({ length: 8 }, () => {
    const m = new THREE.Mesh(packetGeo, packetMat);
    b.root.add(m);
    return m;
  });

  // 6 — native capabilities orbiting the device
  const caps = b.group(b.root, [0, 13, -6]);
  const capLabels = CAPABILITIES.map((c, i) => {
    const a = (i / CAPABILITIES.length) * Math.PI * 2 + 0.4;
    return b.label(c, 1.2, { color: COLORS.white, frame: true }, caps, [Math.cos(a) * 11, Math.sin(i * 1.7) * 3, Math.sin(a) * 11]);
  });

  return b.build(({ time, clock, reduced }) => {
    const presence = zonePresence(time, MOBILE);
    const r = (k: number) => stepReveal(time, MOBILE, n, k) * presence;
    const pos = stepPosition(time, MOBILE, n);

    mapMat.uniforms.uPower!.value = 0.25 + 0.75 * presence;

    const r0 = r(0);
    phone.visible = r0 > 0.004;
    phone.position.y = 13 - (1 - r0) * 8;
    fade(phoneEdge, r0 * 0.9);
    secondary.forEach((e) => fade(e, r0 * 0.5));

    const r1 = r(1);
    setLineReveal(route.geometry, r1);
    fade(route, r1 > 0 ? 0.9 * presence : 0);
    const u = 0.04 + 0.92 * smoothstep(0.6, 5.6, pos);
    marker.position.copy(routeCurve.getPointAt(Math.min(u, r1 * 0.999)));
    marker.visible = r1 > 0.01;
    markerRing.scale.setScalar(reduced ? 1 : 1 + 0.3 * Math.sin(clock * 3));

    const offline = r(2) * (1 - r(4));
    const online = 1 - offline;
    screenMat.uniforms.uPower!.value = r0;
    screenMat.uniforms.uOffline!.value = offline;
    screenMat.uniforms.uSync!.value = smoothstep(4.3, 5.2, pos);
    fade(offlineLabel, offline);
    fade(onlineLabel, r(4));

    rings.forEach((ring, i) => {
      const phase = reduced ? (i + 1) / 4 : (clock * 0.22 + i / 3) % 1;
      ring.scale.setScalar(2 + phase * 16);
      fade(ring, (1 - phase) * 0.55 * online * r0);
    });

    const r3 = r(3);
    store.visible = r3 > 0.004;
    storeMats.forEach((m, i) => fade(m, smoothstep(i * 0.2, i * 0.2 + 0.5, r3) * (0.35 + 0.5 * offline + 0.15)));
    fade(storeLabel, r3);

    const r5 = r(5);
    fade(serverEdge, 0.3 + 0.6 * r5);
    fade(serverLabel, Math.max(r(4) * 0.5, r5));
    fade(syncLine, r5 * 0.5);
    packetMat.opacity = r5;
    packets.forEach((p, i) => {
      const phase = reduced ? (i + 0.5) / packets.length : (clock * 0.28 + i / packets.length) % 1;
      p.position.copy(syncCurve.getPointAt(phase));
      p.visible = r5 > 0.004;
    });

    const r6 = r(6);
    caps.rotation.y = reduced ? 0 : clock * 0.12;
    capLabels.forEach((l, i) => fade(l, smoothstep(i * 0.15, i * 0.15 + 0.5, r6)));
  });
}
