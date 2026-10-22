import * as THREE from 'three';
import { stepCounts, ZONES } from '../../../animation/animationConfig';
import { smoothstep, stepReveal, zonePresence } from '../../../animation/worldState';
import { arcPoints, COLORS, glowLineMaterial, glowMaterial, setLineReveal, structureMaterial } from '../sceneKit';
import { fade, ZoneBuilder, type Zone } from '../zoneBuilder';

const INTEGRATIONS = 5;
const SYSTEMS: { label: string; color: string }[] = [
  { label: 'CRM · ODOO', color: COLORS.amber },
  { label: 'SAP BILLING', color: COLORS.amber },
  { label: 'COMMISSION API', color: COLORS.cyan },
  { label: 'WEB APP', color: COLORS.cyan },
  { label: 'MOBILE APP', color: COLORS.magenta },
  { label: 'AUTH · SSO', color: COLORS.violet },
  { label: 'EMAIL', color: COLORS.white },
  { label: 'PAYMENTS', color: COLORS.magenta },
];

/**
 * Integration network. Steps (content/projects.ts → integrationNetwork.sequence):
 *  0 independent systems · 1 connection paths · 2 messages · 3 connected network · 4 production
 */
export function buildIntegrationNetwork(): Zone {
  const b = new ZoneBuilder();
  b.root.position.set(...ZONES.integrations.center);
  const n = stepCounts.integrations;

  const hub = b.group();
  const hubRing = b.mesh(new THREE.TorusGeometry(5.5, 0.35, 8, 64), glowMaterial(COLORS.cyan, 0), hub);
  const hubCore = b.edges(new THREE.IcosahedronGeometry(3, 0), COLORS.magenta, 0, hub);
  const hubLabel = b.label('INTEGRATION LAYER', 1.4, { color: COLORS.cyan, frame: true }, b.root, [0, 8.5, 0]);

  const nodeGeo = b.own(new THREE.BoxGeometry(3.2, 3.2, 3.2));
  const nodeBody = b.own(structureMaterial(COLORS.indigo));
  const nodes = SYSTEMS.map((s, i) => {
    const a = (i / SYSTEMS.length) * Math.PI * 2 + Math.PI / SYSTEMS.length;
    const p = new THREE.Vector3(Math.cos(a) * 34, Math.sin(a * 2) * 7, Math.sin(a) * 22);
    const g = b.group(b.root, [p.x, p.y, p.z]);
    g.add(new THREE.Mesh(nodeGeo, nodeBody));
    const edge = b.edges(new THREE.BoxGeometry(3.2, 3.2, 3.2), s.color, 0, g);
    const label = b.label(s.label, 1.2, { color: s.color }, g, [0, 3.4, 0]);
    const curve = new THREE.CatmullRomCurve3(arcPoints(p, new THREE.Vector3(0, 0, 0), 9, 16));
    const link = b.line(curve.getPoints(60), glowLineMaterial(s.color, 0.7));
    const packet = b.mesh(new THREE.SphereGeometry(0.5, 10, 10), glowMaterial(s.color, 0));
    return { g, p, edge, label, curve, link, packet };
  });

  const meshRing = b.line(
    [...nodes.map((nd) => nd.p), nodes[0]!.p].flatMap((p, i, arr) => (i === 0 ? [p] : arcPoints(arr[i - 1]!, p, 3, 10).slice(1))),
    glowLineMaterial(COLORS.white, 0),
  );

  const beam = b.mesh(new THREE.CylinderGeometry(0.4, 1.6, 60, 12, 1, true).translate(0, 30, 0), glowMaterial(COLORS.magenta, 0));
  const prodLabel = b.label('PRODUCTION', 1.5, { color: COLORS.magenta, frame: true }, b.root, [0, 40, 0]);

  return b.build(({ time, clock, reduced }) => {
    const presence = zonePresence(time, INTEGRATIONS);
    const r = (k: number) => stepReveal(time, INTEGRATIONS, n, k) * presence;
    const r0 = r(0);
    const r1 = r(1);
    const r2 = r(2);
    const r3 = r(3);
    const r4 = r(4);

    hub.rotation.y = clock * 0.2;
    hubRing.rotation.x = Math.PI / 2 + (reduced ? 0 : Math.sin(clock * 0.3) * 0.25);
    fade(hubRing, 0.15 + 0.85 * Math.max(r1 * 0.6, r3));
    fade(hubCore, 0.1 + 0.8 * r1);
    fade(hubLabel, r1);

    nodes.forEach((nd, i) => {
      const v = smoothstep(i * 0.08, i * 0.08 + 0.4, r0);
      nd.g.visible = v > 0.004;
      nd.g.scale.setScalar(0.5 + 0.5 * v);
      nd.g.rotation.y = clock * 0.25 + i;
      fade(nd.edge, v * (0.55 + 0.45 * r3));
      fade(nd.label, v);
      setLineReveal(nd.link.geometry, smoothstep(i * 0.06, i * 0.06 + 0.5, r1));
      nd.link.visible = r1 > 0.004;
      const phase = reduced ? 0.5 : (clock * 0.32 + i * 0.137) % 1;
      // Messages travel both ways: even systems publish, odd ones consume.
      nd.packet.position.copy(nd.curve.getPointAt(i % 2 === 0 ? phase : 1 - phase));
      fade(nd.packet, r2);
    });

    fade(meshRing, r3 * 0.35);
    fade(beam, r4 * 0.35);
    fade(prodLabel, r4);
  });
}
