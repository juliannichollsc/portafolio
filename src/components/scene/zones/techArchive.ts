import * as THREE from 'three';
import { stepCounts, ZONES } from '../../../animation/animationConfig';
import { smoothstep, stepPosition, zonePresence } from '../../../animation/worldState';
import { technologies } from '../../../content/technologies';
import { COLORS, glowLineMaterial, glowMaterial, structureMaterial } from '../sceneKit';
import { fade, ZoneBuilder, type Zone } from '../zoneBuilder';

const ARCHIVE = 7;
const CLUSTER_COLORS = [COLORS.cyan, COLORS.white, COLORS.magenta, COLORS.cyan, COLORS.amber, COLORS.white, COLORS.violet];

/**
 * Technology archive: one cluster of identical monoliths per category, one
 * monolith per technology. Heights are uniform on purpose — this is an
 * inventory, not a score screen.
 */
export function buildTechArchive(): Zone {
  const b = new ZoneBuilder();
  b.root.position.set(...ZONES.archive.center);
  const n = stepCounts.archive;
  const spacing = ZONES.archive.clusterSpacing;

  const rail = b.line(
    [new THREE.Vector3(-((n - 1) / 2) * spacing - 16, 0.1, 9), new THREE.Vector3(((n - 1) / 2) * spacing + 16, 0.1, 9)],
    glowLineMaterial(COLORS.cyan, 0.5),
  );

  const monolithGeo = b.own(new THREE.BoxGeometry(1.8, 11, 1.8).translate(0, 5.5, 0));
  const capGeo = b.own(new THREE.BoxGeometry(1.9, 0.35, 1.9));
  const total = technologies.reduce((sum, c) => sum + c.items.length, 0);
  // All monolith bodies in one draw call; caps are instanced per cluster so each can light up on its own.
  const bodies = new THREE.InstancedMesh(monolithGeo, b.own(structureMaterial(COLORS.midnight)), total);
  b.root.add(bodies);
  b.own(bodies);
  const m4 = new THREE.Matrix4();
  let body = 0;

  const clusters = technologies.map((category, k) => {
    const color = CLUSTER_COLORS[k % CLUSTER_COLORS.length]!;
    const cx = (k - (n - 1) / 2) * spacing;
    const g = b.group(b.root, [cx, 0, 0]);
    const capMat = b.own(glowMaterial(color, 0.3));
    const count = category.items.length;
    const caps = new THREE.InstancedMesh(capGeo, capMat, count);
    b.own(caps);
    g.add(caps);
    category.items.forEach((_, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = (col - 2) * 3.2 + (row % 2) * 1.6;
      const z = -row * 3.6;
      bodies.setMatrixAt(body++, m4.makeTranslation(cx + x, 0, z));
      caps.setMatrixAt(i, m4.makeTranslation(x, 11.2, z));
    });
    caps.computeBoundingSphere();
    const code = b.label(category.code, 2.4, { color, frame: true }, g, [0, 15.5, 0]);
    const title = b.label(category.title.toUpperCase(), 1.1, { color: COLORS.white }, g, [0, 13.4, 0]);
    const floor = b.mesh(new THREE.RingGeometry(9.5, 10, 6).rotateX(-Math.PI / 2), glowMaterial(color, 0.2), g, [0, 0.08, -Math.floor((count - 1) / 5) * 1.8]);
    return { capMat, code, title, floor };
  });
  bodies.computeBoundingSphere();

  return b.build(({ time }) => {
    const presence = zonePresence(time, ARCHIVE);
    const pos = stepPosition(time, ARCHIVE, n);
    fade(rail, 0.2 + 0.4 * presence);
    clusters.forEach((c, k) => {
      const focus = 1 - smoothstep(0, 1.2, Math.abs(pos - k));
      const seen = smoothstep(k - 0.8, k, pos);
      c.capMat.opacity = (0.15 + 0.35 * seen + 0.5 * focus) * presence;
      fade(c.code, (0.3 + 0.7 * Math.max(focus, seen * 0.6)) * presence);
      fade(c.title, (0.15 + 0.85 * focus) * presence);
      fade(c.floor, (0.1 + 0.6 * focus) * presence);
    });
  });
}
