import * as THREE from 'three';
import { stepCounts, ZONES } from '../../../animation/animationConfig';
import { lerp, smoothstep, stepReveal, zonePresence } from '../../../animation/worldState';
import { agents } from '../../../content/aiEngineering';
import { COLORS, glowLineMaterial, glowMaterial, structureMaterial } from '../sceneKit';
import { fade, ZoneBuilder, type Zone } from '../zoneBuilder';

const AI = 6;
const STATION_RADIUS = 20;
const CORE_Y = 7;

/**
 * AI engineering laboratory. Steps (content/aiEngineering.ts → aiWorkflow):
 *  0 task arrives · 1 decomposition · 2 hand-off to specialists · 3 parallel work
 *  4 results converge · 5 verification · 6 the engineer decides
 */
export function buildAILaboratory(): Zone {
  const b = new ZoneBuilder();
  b.root.position.set(...ZONES.ai.center);
  const n = stepCounts.ai;

  // Floor
  b.mesh(new THREE.CylinderGeometry(34, 34, 1, 6), structureMaterial(COLORS.bg), b.root, [0, -0.5, 0]);
  const floorEdge = b.edges(new THREE.CylinderGeometry(34, 34, 1, 6), COLORS.violet, 0.5, b.root, [0, -0.5, 0]);
  const innerRing = b.mesh(new THREE.RingGeometry(STATION_RADIUS - 0.2, STATION_RADIUS + 0.2, 96).rotateX(-Math.PI / 2), glowMaterial(COLORS.violet, 0.4), b.root, [0, 0.05, 0]);

  // Orchestrator
  const orch = b.group(b.root, [0, CORE_Y, 0]);
  const orchShell = b.edges(new THREE.DodecahedronGeometry(4.6, 0), COLORS.violet, 0.8, orch);
  const orchCore = b.mesh(new THREE.IcosahedronGeometry(2, 1), glowMaterial(COLORS.violet, 0.8), orch);
  const orchLabel = b.label('ORCHESTRATOR', 1.4, { color: COLORS.violet, frame: true }, b.root, [0, CORE_Y + 7.5, 0]);

  // Incoming task
  const task = b.mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), glowMaterial(COLORS.white, 0));
  const taskLabel = b.label('REQUIREMENT', 1.1, { color: COLORS.white }, task, [0, 2.6, 0]);

  // Stations
  const padGeo = b.own(new THREE.CylinderGeometry(3.2, 3.6, 1.6, 6));
  const padBody = b.own(structureMaterial(COLORS.midnight));
  const screenGeo = b.own(new THREE.PlaneGeometry(4.6, 2.8));
  const stations = agents.map((agent, i) => {
    const a = (i / agents.length) * Math.PI * 2 + Math.PI / agents.length;
    const p = new THREE.Vector3(Math.sin(a) * STATION_RADIUS, 0, Math.cos(a) * STATION_RADIUS);
    const g = b.group(b.root, [p.x, 0.8, p.z]);
    g.add(new THREE.Mesh(padGeo, padBody));
    const screenMat = b.own(glowMaterial(COLORS.violet, 0.1));
    screenMat.side = THREE.DoubleSide;
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 4.2, 0);
    screen.rotation.y = a + Math.PI; // face the orchestrator
    g.add(screen);
    const label = b.label(agent.label, 1.2, { color: COLORS.white, frame: true }, g, [0, 7.2, 0]);
    const packet = b.mesh(new THREE.OctahedronGeometry(0.8, 0), glowMaterial(COLORS.magenta, 0));
    const link = b.line([new THREE.Vector3(0, CORE_Y, 0), new THREE.Vector3(p.x, 4.5, p.z)], glowLineMaterial(COLORS.violet, 0));
    return { g, p, screen, label, packet, link };
  });

  // Verification scanner
  const scanner = b.mesh(new THREE.TorusGeometry(6.5, 0.12, 6, 64).rotateX(Math.PI / 2), glowMaterial(COLORS.cyan, 0), b.root);

  // The engineer, between the visitor and the orchestrator
  const engineer = b.group(b.root, [-7, 0, 13]);
  b.mesh(new THREE.CylinderGeometry(2.2, 2.6, 1, 24), structureMaterial(COLORS.midnight), engineer, [0, 0.5, 0]);
  const figure = b.mesh(new THREE.CapsuleGeometry(0.55, 1.7, 6, 12), glowMaterial(COLORS.amber, 0.2), engineer, [0, 2.4, 0]);
  const engineerLabel = b.label('ENGINEER · FINAL DECISION', 0.95, { color: COLORS.amber, frame: true }, engineer, [0, 5, 0]);
  const decision = b.line([new THREE.Vector3(0, CORE_Y, 0), new THREE.Vector3(-7, 3.4, 13)], glowLineMaterial(COLORS.amber, 0));

  const tmp = new THREE.Vector3();
  const core = new THREE.Vector3(0, CORE_Y, 0);

  return b.build(({ time, clock, reduced }) => {
    const presence = zonePresence(time, AI);
    const r = (k: number) => stepReveal(time, AI, n, k) * presence;
    const [r0, r1, r2, r3, r4, r5, r6] = [0, 1, 2, 3, 4, 5, 6].map(r) as [number, number, number, number, number, number, number];

    fade(floorEdge, 0.2 + 0.4 * presence);
    fade(innerRing, 0.15 + 0.35 * r2);

    orch.rotation.y = clock * (0.15 + r1 * 0.35);
    orch.rotation.x = reduced ? 0 : Math.sin(clock * 0.4) * 0.2;
    fade(orchShell, 0.3 + 0.7 * r1);
    fade(orchCore, 0.25 + 0.6 * r1 + 0.15 * r5);
    (orchCore.material as THREE.MeshBasicMaterial).color.set(r6 > 0.5 ? COLORS.amber : COLORS.violet);
    fade(orchLabel, r1);

    // Task falls into the orchestrator, then disappears when decomposed.
    task.position.set(0, lerp(42, CORE_Y + 1, r0), 0);
    task.rotation.set(clock * 0.5, clock * 0.7, 0);
    fade(task, r0 * (1 - smoothstep(0.2, 0.9, r1)));
    fade(taskLabel, r0 * (1 - smoothstep(0, 0.5, r1)));

    stations.forEach((s, i) => {
      const out = smoothstep(i * 0.06, i * 0.06 + 0.6, r2);
      const back = r4;
      // Packets: core → station (step 2), stay while working (step 3), station → core (step 4).
      tmp.set(s.p.x, 4.5, s.p.z);
      s.packet.position.copy(core).lerp(tmp, out * (1 - back));
      s.packet.rotation.y = clock;
      fade(s.packet, r1 * (1 - smoothstep(0.85, 1, back)));
      fade(s.link, Math.max(out, back) * 0.5 * (1 - r6 * 0.6));
      const working = r3 * (1 - r5 * 0.5);
      fade(s.screen, 0.08 + working * (reduced ? 0.6 : 0.45 + 0.25 * Math.sin(clock * 3 + i)));
      fade(s.label, 0.35 + 0.65 * Math.max(r2, presence * 0.3));
    });

    scanner.position.y = lerp(0.5, CORE_Y + 7, reduced ? 0.5 : (Math.sin(clock * 1.4) + 1) / 2);
    fade(scanner, r5 * (1 - r6 * 0.7));

    fade(figure, 0.12 + 0.55 * r6);
    fade(engineerLabel, 0.25 + 0.75 * r6);
    fade(decision, r6 * 0.9);
  });
}
