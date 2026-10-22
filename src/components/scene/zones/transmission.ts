import * as THREE from 'three';
import { ZONES } from '../../../animation/animationConfig';
import { smoothstep, zonePresence } from '../../../animation/worldState';
import { COLORS, glowLineMaterial, glowMaterial, seededRandom, setLineReveal, structureMaterial, arcPoints } from '../sceneKit';
import { fade, ZoneBuilder, type Zone } from '../zoneBuilder';

const CONTACT = 8;
const MAST_TOP = 26;

/** Final transmission: a quiet station on the horizon; every signal converges on one beam. */
export function buildTransmission(): Zone {
  const b = new ZoneBuilder();
  b.root.position.set(...ZONES.contact.center);
  const rand = seededRandom(9);

  b.mesh(new THREE.CylinderGeometry(7, 9, 2, 6), structureMaterial(COLORS.midnight), b.root, [0, 1, 0]);
  b.mesh(new THREE.CylinderGeometry(0.5, 1.1, MAST_TOP, 8).translate(0, MAST_TOP / 2 + 2, 0), structureMaterial(COLORS.steel));
  const mastEdge = b.edges(new THREE.CylinderGeometry(7, 9, 2, 6), COLORS.cyan, 0.6, b.root, [0, 1, 0]);
  const dish = b.edges(new THREE.SphereGeometry(4.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2.4), COLORS.cyan, 0.7, b.root, [0, MAST_TOP - 2, 1.5]);
  dish.rotation.x = -0.9;
  const beacon = b.mesh(new THREE.SphereGeometry(1.2, 16, 16), glowMaterial(COLORS.white, 1), b.root, [0, MAST_TOP + 2, 0]);
  const beam = b.mesh(new THREE.CylinderGeometry(0.25, 1.4, 260, 12, 1, true).translate(0, 130 + MAST_TOP + 2, 0), glowMaterial(COLORS.cyan, 0));

  // Signals from every zone of the journey converge here.
  const colors = [COLORS.cyan, COLORS.magenta, COLORS.violet, COLORS.amber, COLORS.white];
  const signals = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + rand() * 0.3;
    const start = new THREE.Vector3(Math.cos(a) * (120 + rand() * 80), 2 + rand() * 30, Math.sin(a) * 60 + 140);
    return b.line(arcPoints(start, new THREE.Vector3(0, MAST_TOP + 2, 0), 30 + rand() * 30, 64), glowLineMaterial(colors[i % colors.length]!, 0.55));
  });

  return b.build(({ time, clock, reduced }) => {
    const presence = zonePresence(time, CONTACT);
    const arrive = smoothstep(7.85, 8.35, time);
    fade(mastEdge, 0.3 + 0.5 * presence);
    fade(dish, 0.3 + 0.5 * presence);
    fade(beacon, 0.4 + 0.6 * (reduced ? 1 : 0.6 + 0.4 * Math.sin(clock * 2)));
    fade(beam, arrive * (reduced ? 0.3 : 0.24 + 0.08 * Math.sin(clock * 1.3)));
    signals.forEach((s, i) => {
      setLineReveal(s.geometry, smoothstep(7.6 + i * 0.03, 8.2 + i * 0.03, time));
      s.visible = presence > 0.01;
    });
  });
}
