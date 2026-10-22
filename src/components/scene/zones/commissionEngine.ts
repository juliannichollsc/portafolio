import * as THREE from 'three';
import { stepCounts, ZONES } from '../../../animation/animationConfig';
import { smoothstep, stepPosition, stepReveal, zonePresence } from '../../../animation/worldState';
import { COLORS, glowLineMaterial, glowMaterial, structureMaterial } from '../sceneKit';
import { fade, ZoneBuilder, type Zone } from '../zoneBuilder';

const SAAS = 3;
const MODULES = ['COMMISSIONS', 'PAYMENTS', 'CHARGEBACKS', 'INVOICES', 'LEDGER', 'BALANCES'];
const STAGES: { label: string; pos: THREE.Vector3Tuple }[] = [
  { label: 'SRA', pos: [-17, -5, 10] },
  { label: 'M1', pos: [0, -7, 14] },
  { label: 'NTP', pos: [17, -5, 10] },
];

/**
 * The commission engine: a conceptual model of the CommissionTools domain.
 * Steps (see content/projects.ts → commissionTools.sequence):
 *  0 core · 1 workflow stages · 2 upline hierarchy · 3 financial modules
 *  4 backend + database · 5 frontend modules · 6 audit trail
 */
export function buildCommissionEngine(): Zone {
  const b = new ZoneBuilder();
  b.root.position.set(...ZONES.saas.center);
  const n = stepCounts.saas;

  // 0 — core
  const core = b.group();
  const shell = b.edges(new THREE.IcosahedronGeometry(6, 1), COLORS.cyan, 0.7, core);
  const heart = b.mesh(new THREE.OctahedronGeometry(2.4, 0), glowMaterial(COLORS.magenta, 0.9), core);
  const coreLabel = b.label('COMMISSION ENGINE', 1.5, { color: COLORS.white, frame: true }, b.root, [0, 8.6, 0]);

  // 1 — workflow stages
  const stageRing = new THREE.TorusGeometry(2.2, 0.14, 6, 36);
  b.own(stageRing);
  const stageMat = b.own(glowMaterial(COLORS.cyan, 0));
  const stages = STAGES.map((s) => {
    const m = new THREE.Mesh(stageRing, stageMat);
    m.position.set(...s.pos);
    b.root.add(m);
    return { ring: m, label: b.label(s.label, 1.4, { color: COLORS.cyan }, b.root, [s.pos[0], s.pos[1] + 3.6, s.pos[2]]) };
  });
  const flowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-27, -3, 4),
    ...STAGES.map((s) => new THREE.Vector3(...s.pos)),
    new THREE.Vector3(27, -3, 4),
  ]);
  const flow = b.line(flowCurve.getPoints(90), glowLineMaterial(COLORS.cyan, 0.8));
  const pulse = b.mesh(new THREE.SphereGeometry(0.7, 12, 12), glowMaterial(COLORS.magenta, 1));

  // 2 — upline hierarchy (the sale's consultant at the bottom, uplines above)
  const levels: THREE.Vector3[][] = [
    [new THREE.Vector3(0, 11, 0)],
    [new THREE.Vector3(-7, 16.5, -1), new THREE.Vector3(7, 16.5, -1)],
    [new THREE.Vector3(-10.5, 22, -2), new THREE.Vector3(-3.5, 22, -2), new THREE.Vector3(3.5, 22, -2), new THREE.Vector3(10.5, 22, -2)],
  ];
  const nodeGeo = b.own(new THREE.OctahedronGeometry(0.9, 0));
  const hierarchy = levels.map((level, l) => {
    const material = b.own(glowMaterial(l === 0 ? COLORS.magenta : COLORS.white, 0));
    const lineMat = b.own(glowLineMaterial(COLORS.magenta, 0));
    const nodes = level.map((p) => {
      const m = new THREE.Mesh(nodeGeo, material);
      m.position.copy(p);
      b.root.add(m);
      return m;
    });
    const links: THREE.Line[] = [];
    if (l > 0) {
      level.forEach((p, i) => {
        const parent = levels[l - 1]![Math.floor(i / 2)]!;
        links.push(b.line([parent, p], lineMat));
      });
    } else {
      links.push(b.line([new THREE.Vector3(0, 6, 0), level[0]!], lineMat));
    }
    return { material, lineMat, nodes, links };
  });
  const hierarchyLabel = b.label('UPLINE HIERARCHY', 1.2, { color: COLORS.magenta }, b.root, [0, 25.5, -2]);

  // 3 — financial modules on an orbit
  const orbit = b.group();
  const orbitRing = b.mesh(new THREE.TorusGeometry(21, 0.08, 4, 120).rotateX(Math.PI / 2), glowMaterial(COLORS.magenta, 0), orbit);
  const moduleBody = b.own(structureMaterial(COLORS.indigo));
  const moduleGeo = b.own(new THREE.BoxGeometry(4.2, 2.4, 2.4));
  const spokeMat = b.own(glowLineMaterial(COLORS.magenta, 0));
  const modules = MODULES.map((name, i) => {
    const a = (i / MODULES.length) * Math.PI * 2;
    const p = new THREE.Vector3(Math.sin(a) * 21, 0, Math.cos(a) * 21);
    const g = b.group(orbit, [p.x, p.y, p.z]);
    g.add(new THREE.Mesh(moduleGeo, moduleBody));
    const edge = b.edges(new THREE.BoxGeometry(4.2, 2.4, 2.4), COLORS.magenta, 0, g);
    const label = b.label(name, 1, { color: COLORS.white }, g, [0, 2.6, 0]);
    const spoke = b.line([p.clone().multiplyScalar(0.92), p.clone().multiplyScalar(0.3)], spokeMat, orbit);
    return { g, edge, label, spoke };
  });

  // 4 — backend and database layers
  const api = b.group(b.root, [0, -13, 0]);
  b.mesh(new THREE.CylinderGeometry(15, 15, 0.6, 6), structureMaterial(COLORS.midnight), api);
  const apiEdge = b.edges(new THREE.CylinderGeometry(15, 15, 0.6, 6), COLORS.cyan, 0, api);
  const apiLabel = b.label('NESTJS API · GUARDS', 1.3, { color: COLORS.cyan, frame: true }, api, [19, 1.5, 0]);
  const db = b.group(b.root, [0, -18, 0]);
  const dbParts = [0, 1, 2].map((i) => {
    b.mesh(new THREE.CylinderGeometry(5.5, 5.5, 1.7, 32), structureMaterial(COLORS.midnight), db, [0, -i * 2.4, 0]);
    return b.edges(new THREE.CylinderGeometry(5.5, 5.5, 1.7, 32), COLORS.cyan, 0, db, [0, -i * 2.4, 0]);
  });
  const dbLabel = b.label('POSTGRESQL · TYPEORM', 1.3, { color: COLORS.cyan, frame: true }, db, [12, -2, 0]);
  const streamGeo = b.own(new THREE.BoxGeometry(0.25, 1.4, 0.25));
  const streamMat = b.own(glowMaterial(COLORS.cyan, 0));
  const streams = Array.from({ length: 10 }, (_, i) => {
    const m = new THREE.Mesh(streamGeo, streamMat);
    m.position.set(i % 2 === 0 ? -2.6 : 2.6, 0, (i % 5) - 2);
    b.root.add(m);
    return m;
  });

  // 5 — frontend feature modules (holographic panel)
  const panel = b.group(b.root, [-31, 13, 3]);
  panel.rotation.y = 0.55;
  const tileGeo = b.own(new THREE.PlaneGeometry(3.4, 2.2));
  const tiles = Array.from({ length: 9 }, (_, i) => {
    const m = b.own(glowMaterial(i === 4 ? COLORS.magenta : COLORS.cyan, 0));
    const mesh = new THREE.Mesh(tileGeo, m);
    mesh.position.set(((i % 3) - 1) * 4, (1 - Math.floor(i / 3)) * 2.8, 0);
    panel.add(mesh);
    return mesh;
  });
  const panelLabel = b.label('REACT 19 · FEATURE MODULES', 1.1, { color: COLORS.cyan }, panel, [0, 5.2, 0]);

  // 6 — audit trail
  const audit = b.group(b.root, [30, -10, 2]);
  const tickGeo = b.own(new THREE.BoxGeometry(2.6, 0.35, 0.35));
  const tickMat = b.own(glowMaterial(COLORS.amber, 0.9));
  const ticks = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Mesh(tickGeo, tickMat);
    m.position.set(i % 2 === 0 ? 0 : 0.6, i * 1.5, 0);
    audit.add(m);
    return m;
  });
  const auditLabel = b.label('AUDIT TRAIL', 1.2, { color: COLORS.amber, frame: true }, audit, [0, 26, 0]);

  return b.build(({ time, clock, reduced }) => {
    const presence = zonePresence(time, SAAS);
    const r = (k: number) => stepReveal(time, SAAS, n, k) * presence;
    const pos = stepPosition(time, SAAS, n);

    const r0 = r(0);
    core.scale.setScalar(0.45 + 0.55 * r0);
    core.rotation.y = clock * 0.15;
    heart.rotation.x = clock * 0.4;
    fade(shell, 0.15 + 0.6 * r0);
    fade(heart, 0.2 + 0.8 * r0);
    fade(coreLabel, r0);

    const r1 = r(1);
    stages.forEach((s, i) => {
      fade(s.ring, smoothstep(i * 0.25, i * 0.25 + 0.5, r1));
      fade(s.label, smoothstep(i * 0.25, i * 0.25 + 0.5, r1));
    });
    fade(flow, r1 * 0.85);
    const u = reduced ? 0.5 : (clock * 0.09) % 1;
    pulse.position.copy(flowCurve.getPointAt(u));
    fade(pulse, r1);

    hierarchy.forEach((level, l) => {
      const v = smoothstep(1.25 + l * 0.25, 1.6 + l * 0.25, pos) * presence;
      level.material.opacity = v;
      level.lineMat.opacity = v * 0.8;
      level.nodes.forEach((m) => {
        m.visible = v > 0.004;
        m.rotation.y = clock * 0.6;
      });
      level.links.forEach((line) => (line.visible = v > 0.004));
    });
    fade(hierarchyLabel, smoothstep(1.7, 2, pos) * presence);

    const r3 = r(3);
    orbit.rotation.y = clock * 0.035;
    fade(orbitRing, r3 * 0.6);
    spokeMat.opacity = r3 * 0.7;
    modules.forEach((m, i) => {
      const v = smoothstep(2.25 + i * 0.1, 2.65 + i * 0.1, pos) * presence;
      m.g.visible = v > 0.004;
      m.g.scale.setScalar(0.6 + 0.4 * v);
      fade(m.edge, v * 0.9);
      fade(m.label, v);
      m.spoke.visible = v > 0.004;
    });

    const r4 = r(4);
    api.visible = db.visible = r4 > 0.004;
    api.position.y = -13 - (1 - r4) * 6;
    db.position.y = -18 - (1 - r4) * 10;
    fade(apiEdge, r4 * 0.9);
    dbParts.forEach((e) => fade(e, r4 * 0.8));
    fade(apiLabel, r4);
    fade(dbLabel, r4);
    streamMat.opacity = r4 * 0.9;
    streams.forEach((m, i) => {
      const phase = reduced ? i / streams.length : (clock * 0.35 + i / streams.length) % 1;
      m.position.y = -6 - phase * 14;
      m.visible = r4 > 0.004;
    });

    const r5 = r(5);
    panel.visible = r5 > 0.004;
    tiles.forEach((tile, i) => fade(tile, smoothstep(i * 0.06, i * 0.06 + 0.45, r5) * 0.55));
    fade(panelLabel, r5);

    const r6 = r(6);
    audit.visible = r6 > 0.004;
    const shown = Math.round(r6 * ticks.length);
    ticks.forEach((m, i) => (m.visible = i < shown));
    fade(auditLabel, r6);
  });
}
