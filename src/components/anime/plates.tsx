import type { ReactNode } from 'react';
import { agents } from '../../content/aiEngineering';
import { experience } from '../../content/experience';
import { domains } from '../../content/navigation';
import { technologies } from '../../content/technologies';
import { focus, GRAY, GREEN, INK, INK_2, labelWidth, Lbl, ORANGE, PAPER, Plate, RED, Skyline, step, STEEL } from './animeKit';

/*
 * One original illustrated plate per narrative section. Every plate mirrors the
 * meaning of the matching Cyberpunk zone (same steps, same facts), told as an
 * ink-and-paper science-fiction manga page instead of a 3D world.
 */

/** Foreground ground; extends well below the frame so the fast parallax layer never exposes the sky. */
const Ground = ({ y = 760, fill = INK }: { y?: number; fill?: string }) => <rect x="-50" y={y} width="1700" height={1300 - y} fill={fill} />;

/* 01 — Boot: an industrial city at dusk; cranes and a giant gantry. */
function BootPlate() {
  return (
    <Plate id="boot" index={0}>
      <rect width="1600" height="900" fill="url(#sky-dusk)" />
      <g className="par-far">
        <circle cx="800" cy="560" r="250" fill={PAPER} />
        <rect x="550" y="600" width="500" height="210" fill="url(#halftone)" opacity="0.35" />
        <path d="M0 640 L180 560 L320 610 L520 520 L700 600 L900 540 L1100 610 L1300 530 L1600 620 L1600 900 L0 900Z" fill="#3a1610" />
      </g>
      <g className="par-mid">
        <Skyline seed={11} y={770} height={260} color="#1d0d0a" side="#2e1510" lights={RED} />
        <path d="M200 770 C230 640 225 560 210 470 L330 470 C315 560 310 640 340 770Z" fill="#120806" />
        <path d="M1280 770 C1310 660 1305 590 1290 500 L1400 500 C1385 590 1380 660 1410 770Z" fill="#120806" />
        <g className="steam">
          <ellipse cx="270" cy="440" rx="80" ry="28" fill={PAPER} opacity="0.22" />
          <ellipse cx="300" cy="400" rx="60" ry="22" fill={PAPER} opacity="0.15" />
          <ellipse cx="1345" cy="470" rx="70" ry="24" fill={PAPER} opacity="0.2" />
        </g>
        {/* Tower cranes: booms swing with scroll */}
        {[
          [560, 260],
          [1090, 300],
        ].map(([x, top]) => (
          <g key={x}>
            <rect x={x! - 6} y={top} width="12" height={770 - top!} fill={INK} />
            <path d={`M${x! - 6} ${top} L${x! + 6} ${top! + 20} M${x! + 6} ${top! + 40} L${x! - 6} ${top! + 60} M${x! - 6} ${top! + 80} L${x! + 6} ${top! + 100}`} stroke="#3a1610" strokeWidth="2" />
            <g className="crane-boom" style={{ transformOrigin: `${x}px ${top}px` }}>
              <rect x={x! - 140} y={top! - 6} width="360" height="10" fill={INK} />
              <line x1={x! + 180} y1={top! + 4} x2={x! + 180} y2={top! + 120} stroke={INK} strokeWidth="2" />
              <rect x={x! + 170} y={top! + 120} width="20" height="14" fill={INK} />
            </g>
          </g>
        ))}
      </g>
      <g className="par-near">
        {/* Gantry crane — the mechanical silhouette of the opening page */}
        <path d="M60 900 L150 380 L190 380 L120 900Z M1450 900 L1380 380 L1420 380 L1540 900Z" fill={INK} />
        <rect x="120" y="340" width="1350" height="54" fill={INK} />
        <path d="M140 394 L1450 394" stroke={RED} strokeWidth="3" strokeDasharray="22 14" />
        <rect x="700" y="394" width="70" height="40" fill={INK} />
        <line x1="735" y1="434" x2="735" y2="520" stroke={INK} strokeWidth="4" />
        <Ground y={820} />
      </g>
    </Plate>
  );
}

/* 02 — Identity: five beacon towers, one per engineering domain. */
function IdentityPlate() {
  const xs = [930, 1080, 1230, 1380, 1520];
  const hs = [430, 520, 470, 560, 500];
  return (
    <Plate id="identity" index={1} focal="right">
      <rect width="1600" height="900" fill="url(#sky-night)" />
      <circle className="par-far" cx="1180" cy="200" r="90" fill={PAPER} opacity="0.9" />
      <g className="par-far" opacity="0.65">
        <Skyline seed={21} y={780} height={220} color="#1c1915" side="#2a2520" lights={RED} />
      </g>
      <g className="par-mid">
        {xs.map((x, k) => {
          const top = 780 - hs[k]!;
          const label = domains[k]?.id.toUpperCase() ?? '';
          const w = labelWidth(label);
          return (
            <g key={x} style={step(k)}>
              <rect x={x - 32} y={top} width="64" height={hs[k]} fill={INK} />
              <rect x={x + 14} y={top} width="18" height={hs[k]} fill={INK_2} />
              <rect x={x - 32} y={top} width="64" height={hs[k]} fill="none" stroke={PAPER} strokeWidth="2" className="reveal" />
              <line x1={x} y1={top} x2={x} y2={top - 70} stroke={INK} strokeWidth="5" />
              <circle cx={x} cy={top - 76} r="16" fill={RED} className="reveal beacon" />
              <rect x={x - w / 2} y={top + 30} width={w} height="30" fill={PAPER} className="reveal" />
              <Lbl x={x} y={top + 51} textAnchor="middle" className="lbl-ink reveal">
                {label}
              </Lbl>
            </g>
          );
        })}
        {xs.slice(1).map((x, k) => {
          const a = xs[k]!;
          const ya = 780 - hs[k]! - 76;
          const yb = 780 - hs[k + 1]! - 76;
          return (
            <path key={x} d={`M${a} ${ya} Q${(a + x) / 2} ${Math.max(ya, yb) + 60} ${x} ${yb}`} pathLength={1} className="draw" stroke={RED} strokeWidth="3" fill="none" style={step(k + 1)} />
          );
        })}
      </g>
      <g className="par-near">
        <Ground y={780} />
        <path d="M0 780 L1600 780" stroke={PAPER} strokeWidth="2" opacity="0.4" />
      </g>
    </Plate>
  );
}

/* 03 — Career: an elevated railway; one signal per role; the train follows the reader. */
function CareerPlate() {
  const n = experience.length;
  const x0 = 820;
  const span = 720;
  const posX = (k: number) => x0 + (span * k) / (n - 1);
  return (
    <Plate id="career" index={2} focal="right">
      <rect width="1600" height="900" fill="url(#sky-paper)" />
      <rect className="par-far" x="0" y="120" width="1600" height="300" fill="url(#halftone)" opacity="0.12" />
      <g className="par-far">
        <path d="M0 560 L240 470 L420 520 L640 430 L900 520 L1120 450 L1350 510 L1600 440 L1600 640 L0 640Z" fill={PAPER} stroke={INK} strokeWidth="3" />
        <path d="M0 560 L240 470 L420 520 L640 430 L900 520 L1120 450 L1350 510 L1600 440" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="4 8" />
      </g>
      <g className="par-mid">
        {/* Viaduct */}
        <rect x="-20" y="620" width="1640" height="26" fill={INK} />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${i * 140 - 20} 646 L${i * 140 - 20} 820 L${i * 140 + 10} 820 Q${i * 140 + 50} 700 ${i * 140 + 90} 820 L${i * 140 + 120} 820 L${i * 140 + 120} 646Z`} fill={INK} />
        ))}
        <line x1="-20" y1="614" x2="1620" y2="614" stroke={INK} strokeWidth="4" />
        {experience.map((e, k) => (
          <g key={e.id} style={focus(k)}>
            <rect x={posX(k) - 3} y="470" width="6" height="144" fill={INK} />
            <circle cx={posX(k)} cy="470" r="13" fill={PAPER} stroke={INK} strokeWidth="3" />
            <circle cx={posX(k)} cy="470" r="8" fill={GREEN} className="reveal" />
            <circle cx={posX(k)} cy="470" r="8" fill={ORANGE} className="focus" />
            <Lbl x={posX(k)} y="446" textAnchor="middle" className="lbl-ink lbl-year">
              {e.start.slice(0, 4)}
            </Lbl>
          </g>
        ))}
        <g className="train">
          <rect x={x0 - 150} y="574" width="150" height="40" fill={RED} stroke={INK} strokeWidth="3" />
          <rect x={x0 - 140} y="582" width="130" height="10" fill={PAPER} />
          <rect x={x0 - 300} y="574" width="140" height="40" fill={PAPER} stroke={INK} strokeWidth="3" />
          <rect x={x0 - 290} y="582" width="120" height="10" fill={INK} opacity="0.7" />
        </g>
      </g>
      <g className="par-near">
        <rect x="-50" y="820" width="1700" height="480" fill={INK} />
        <path d="M0 830 L1600 830" stroke={RED} strokeWidth="6" />
      </g>
    </Plate>
  );
}

/* 04 — SaaS: a command center wall display; the commission engine diagram draws itself. */
function SaasPlate() {
  const box = (x: number, y: number, w: number, h: number, label: string, k: number, tone = PAPER) => (
    <g key={label} style={step(k)}>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={tone} strokeWidth="2.5" pathLength={1} className="draw" />
      <Lbl x={x + w / 2} y={y + h / 2 + 6} textAnchor="middle" className="reveal">
        {label}
      </Lbl>
    </g>
  );
  const line = (d: string, k: number, color = PAPER) => <path key={d} d={d} pathLength={1} className="draw" stroke={color} strokeWidth="2" fill="none" style={step(k)} />;
  const tree = [
    [420, 300],
    [330, 230],
    [510, 230],
    [285, 160],
    [375, 160],
    [465, 160],
    [555, 160],
  ] as const;
  return (
    <Plate id="saas" index={3} focal="left">
      <rect width="1600" height="900" fill="#100d0a" />
      <rect width="1600" height="500" fill="url(#alarm)" className="alarm" />
      <g className="par-mid">
        <polygon points="70,90 790,60 820,770 50,790" fill="#0b0907" stroke={PAPER} strokeWidth="4" />
        <rect x="70" y="100" width="740" height="660" fill="url(#halftone-paper)" opacity="0.05" />
        {/* 0 core */}
        {box(320, 385, 200, 70, 'COMMISSION ENGINE', 0, RED)}
        {/* 1 workflow */}
        {[
          [250, 'SRA'],
          [420, 'M1'],
          [590, 'NTP'],
        ].map(([x, label], i) => (
          <g key={label} style={step(1)}>
            <circle cx={x as number} cy="560" r="34" fill="none" stroke={ORANGE} strokeWidth="3" pathLength={1} className="draw" />
            <Lbl x={x as number} y="566" textAnchor="middle" className="reveal">
              {label}
            </Lbl>
            {i < 2 && line(`M${(x as number) + 38} 560 L${(x as number) + 132} 560 M${(x as number) + 120} 552 L${(x as number) + 132} 560 L${(x as number) + 120} 568`, 1, ORANGE)}
          </g>
        ))}
        {line('M420 455 L420 526', 1, ORANGE)}
        {/* 2 upline hierarchy */}
        {line('M420 385 L420 300', 2)}
        {tree.slice(1).map(([x, y], i) => {
          const parent = tree[Math.floor(i / 2)]!;
          return line(`M${parent[0]} ${parent[1]} L${x} ${y}`, 2);
        })}
        {tree.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x - 9} y={y - 9} width="18" height="18" fill={PAPER} transform={`rotate(45 ${x} ${y})`} className="reveal" style={step(2)} />
        ))}
        <Lbl x="420" y="130" textAnchor="middle" className="reveal lbl-red" style={step(2)}>
          UPLINE HIERARCHY
        </Lbl>
        {/* 3 financial modules */}
        {['COMMISSIONS', 'PAYMENTS', 'CHARGEBACKS'].map((m, i) => box(95, 300 + i * 70, 150, 44, m, 3))}
        {['INVOICES', 'LEDGER', 'BALANCES'].map((m, i) => box(595, 300 + i * 70, 150, 44, m, 3))}
        {[0, 1, 2].map((i) => line(`M245 ${322 + i * 70} L320 420`, 3, STEEL))}
        {[0, 1, 2].map((i) => line(`M595 ${322 + i * 70} L520 420`, 3, STEEL))}
        {/* 4 backend + data */}
        {box(150, 625, 300, 44, 'NESTJS API · GUARDS', 4, GREEN)}
        {box(480, 625, 210, 44, 'POSTGRESQL', 4, GREEN)}
        {line('M420 594 L300 625 M420 594 L585 625', 4, GREEN)}
        {/* 5 frontend modules */}
        <g style={step(5)}>
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={110 + (i % 3) * 34} y={130 + Math.floor(i / 3) * 26} width="28" height="20" fill={i === 4 ? RED : PAPER} className="reveal" />
          ))}
          <Lbl x="110" y="226" className="reveal">
            REACT 19 MODULES
          </Lbl>
        </g>
        {/* 6 audit trail */}
        <g style={step(6)}>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x="740" y={700 - i * 36} width="36" height="8" fill={ORANGE} className="reveal" />
          ))}
          <g className="reveal stamp-pop">
            <rect x="590" y="700" width="140" height="44" fill="none" stroke={RED} strokeWidth="4" transform="rotate(-8 660 722)" />
            <Lbl x="660" y="730" textAnchor="middle" className="lbl-big lbl-red" transform="rotate(-8 660 722)">
              AUDITED
            </Lbl>
          </g>
        </g>
      </g>
      <g className="par-near">
        <path d="M0 900 L0 800 L380 780 L420 860 L900 850 L960 790 L1600 800 L1600 900Z" fill={INK} />
        <Ground y={880} />
        <rect x="1000" y="700" width="260" height="110" fill={INK} />
        <rect x="1010" y="710" width="240" height="50" fill={INK_2} />
      </g>
    </Plate>
  );
}

/* 05 — Mobile: a field map, a device that loses and regains its signal. */
function MobilePlate() {
  const route = 'M880 820 C920 720 860 660 960 620 S1100 640 1080 540 S1180 420 1260 470 S1420 380 1500 300';
  return (
    <Plate id="mobile" index={4} focal="right">
      <rect width="1600" height="900" fill="#1a1916" />
      <g className="par-far">
        {Array.from({ length: 22 }, (_, i) => (
          <line key={`v${i}`} x1={760 + i * 42} y1="0" x2={700 + i * 42} y2="900" stroke={PAPER} strokeWidth={i % 5 === 0 ? 3 : 1} opacity="0.18" />
        ))}
        {Array.from({ length: 22 }, (_, i) => (
          <line key={`h${i}`} x1="700" y1={i * 42} x2="1600" y2={i * 42 - 30} stroke={PAPER} strokeWidth={i % 6 === 0 ? 3 : 1} opacity="0.18" />
        ))}
      </g>
      <path d={route} pathLength={1} className="draw par-far" stroke={ORANGE} strokeWidth="6" fill="none" strokeLinecap="round" style={step(1)} />
      <g className="par-mid">
        {/* Device */}
        <rect x="1130" y="190" width="280" height="520" rx="26" fill={INK} stroke={PAPER} strokeWidth="5" />
        <rect x="1152" y="236" width="236" height="420" fill="#0f0e0c" />
        <g className="reveal" style={step(0)}>
          <rect x="1166" y="252" width="208" height="34" fill={PAPER} />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect x="1166" y={306 + i * 46} width="208" height="34" fill="none" stroke={STEEL} strokeWidth="2" />
              <rect x="1174" y={314 + i * 46} width="18" height="18" fill={ORANGE} />
            </g>
          ))}
        </g>
        <g className="state-offline">
          <rect x="1160" y="420" width="220" height="70" fill="none" stroke={RED} strokeWidth="5" transform="rotate(-10 1270 455)" />
          <Lbl x="1270" y="466" textAnchor="middle" className="lbl-big lbl-red" transform="rotate(-10 1270 455)">
            SIGNAL LOST
          </Lbl>
        </g>
        <g className="reveal" style={step(4)}>
          <Lbl x="1270" y="690" textAnchor="middle" className="lbl-green">
            ● SIGNAL RESTORED
          </Lbl>
        </g>
        {/* Local storage drums */}
        <g className="reveal" style={step(3)}>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <ellipse cx="1030" cy={640 - i * 46} rx="56" ry="16" fill={INK} stroke={ORANGE} strokeWidth="3" />
              <rect x="974" y={640 - i * 46 - 30} width="112" height="30" fill={INK} />
              <ellipse cx="1030" cy={640 - i * 46 - 30} rx="56" ry="16" fill={INK_2} stroke={ORANGE} strokeWidth="3" />
            </g>
          ))}
          <Lbl x="1030" y="490" textAnchor="middle" className="lbl-orange">
            SQLITE QUEUE
          </Lbl>
        </g>
        {/* Sync to the backend tower */}
        <g style={step(5)}>
          <path d="M1410 300 Q1480 200 1540 160" pathLength={1} className="draw" stroke={GREEN} strokeWidth="4" fill="none" />
          <path d="M1540 60 L1510 300 L1570 300Z" fill="none" stroke={PAPER} strokeWidth="4" className="reveal" />
          <Lbl x="1540" y="330" textAnchor="middle" className="reveal">
            API · WS
          </Lbl>
        </g>
        {/* Native capabilities */}
        <g style={step(6)}>
          {['CAMERA', 'GPS', 'FILES', 'BATTERY'].map((c, i) => (
            <g key={c} className="reveal">
              <rect x={i % 2 ? 1430 : 960} y={240 + Math.floor(i / 2) * 110 + (i % 2) * 40} width="130" height="38" fill={PAPER} stroke={INK} strokeWidth="3" />
              <Lbl x={(i % 2 ? 1430 : 960) + 65} y={265 + Math.floor(i / 2) * 110 + (i % 2) * 40} textAnchor="middle" className="lbl-ink">
                {c}
              </Lbl>
            </g>
          ))}
        </g>
      </g>
      <g className="par-near">
        <path d="M600 900 L700 840 L1600 860 L1600 900Z" fill={INK} />
        <Ground y={890} />
      </g>
    </Plate>
  );
}

/* 06 — Integrations: power pylons carrying messages between independent systems. */
const SYSTEMS = ['CRM · ODOO', 'SAP BILLING', 'COMMISSION API', 'WEB APP', 'MOBILE APP', 'AUTH · SSO', 'EMAIL', 'PAYMENTS'];

function Pylon({ x, base, h }: { x: number; base: number; h: number }) {
  const top = base - h;
  return (
    <g>
      <path d={`M${x - 34} ${base} L${x - 6} ${top} L${x + 6} ${top} L${x + 34} ${base}`} fill="none" stroke={INK} strokeWidth="6" />
      <path d={`M${x - 26} ${base - h * 0.25} L${x + 26} ${base - h * 0.25} M${x - 18} ${base - h * 0.5} L${x + 18} ${base - h * 0.5} M${x - 30} ${base} L${x + 22} ${base - h * 0.25} L${x - 22} ${base - h * 0.5} L${x + 14} ${base - h * 0.75}`} stroke={INK} strokeWidth="3" fill="none" />
      <rect x={x - 46} y={top + 10} width="92" height="8" fill={INK} />
    </g>
  );
}

function IntegrationsPlate() {
  const xs = SYSTEMS.map((_, i) => 70 + i * 96);
  const hs = SYSTEMS.map((_, i) => 300 + ((i * 53) % 140));
  const tip = (i: number) => [xs[i]!, 740 - hs[i]! + 14] as const;
  return (
    <Plate id="integrations" index={5} focal="left">
      <rect width="1600" height="900" fill="url(#sky-overcast)" />
      <g className="par-far" opacity="0.55">
        <Skyline seed={51} y={760} height={140} color="#2b2824" side="#36322d" />
      </g>
      <g className="par-mid">
        {xs.map((x, i) => (
          <g key={SYSTEMS[i]} className="reveal" style={{ ['--r' as string]: `clamp(0, calc(var(--s0, 0) * 2 - ${i * 0.12}), 1)` }}>
            <Pylon x={x} base={740} h={hs[i]!} />
            <rect x={x - labelWidth(SYSTEMS[i]!, 12, 10) / 2} y={740 - hs[i]! - 40} width={labelWidth(SYSTEMS[i]!, 12, 10)} height="26" fill={INK} stroke={PAPER} strokeWidth="1.5" />
            <Lbl x={x} y={740 - hs[i]! - 22} textAnchor="middle" className="lbl-small">
              {SYSTEMS[i]}
            </Lbl>
          </g>
        ))}
        {xs.slice(1).map((x, i) => {
          const [ax, ay] = tip(i);
          const [bx, by] = tip(i + 1);
          const d = `M${ax} ${ay} Q${(ax + x) / 2} ${Math.max(ay, by) + 50} ${bx} ${by}`;
          return (
            <g key={x}>
              <path d={d} pathLength={1} className="draw" stroke={INK} strokeWidth="3" fill="none" style={step(1)} />
              <path d={d} pathLength={1} className="reveal flow-dash" stroke={ORANGE} strokeWidth="5" fill="none" style={step(2)} />
            </g>
          );
        })}
        {/* Substation: the integration layer */}
        <g className="reveal" style={{ ['--r' as string]: 'max(var(--s1, 0), var(--s3, 0))' }}>
          <rect x="300" y="650" width="240" height="90" fill={INK} stroke={ORANGE} strokeWidth="3" />
          <Lbl x="420" y="702" textAnchor="middle" className="lbl-orange">
            INTEGRATION LAYER
          </Lbl>
        </g>
        <g className="reveal" style={step(4)}>
          <path d="M420 650 L400 80 L440 80Z" fill={ORANGE} opacity="0.35" />
          <rect x="330" y="40" width="180" height="40" fill={PAPER} stroke={INK} strokeWidth="3" />
          <Lbl x="420" y="67" textAnchor="middle" className="lbl-ink">
            PRODUCTION
          </Lbl>
        </g>
      </g>
      <g className="par-near">
        <Ground y={740} />
      </g>
    </Plate>
  );
}

/* 07 — AI lab: an orchestrator core, six agent pods, and the engineer who decides. */
function AiPlate() {
  const cx = 1200;
  const cy = 430;
  const pods = agents.map((a, i) => {
    const ang = (i / agents.length) * Math.PI * 2 - Math.PI / 2;
    return { ...a, x: cx + Math.cos(ang) * 300, y: cy + Math.sin(ang) * 170 };
  });
  return (
    <Plate id="ai" index={6} focal="right">
      <rect width="1600" height="900" fill="url(#sky-lab)" />
      <g className="par-far" stroke={GRAY} strokeWidth="10" fill="none" opacity="0.6">
        <path d="M700 0 L700 260 Q700 300 740 300 L1700 300" />
        <path d="M760 0 L760 200 Q760 230 790 230 L1700 230" />
        <path d="M1560 0 L1560 900" />
      </g>
      <g className="par-mid">
        <ellipse cx={cx} cy={cy + 40} rx="380" ry="210" fill="none" stroke={GREEN} strokeWidth="2" strokeDasharray="6 10" opacity="0.6" />
        {/* Requirement capsule falling into the core */}
        <g className="capsule">
          <rect x={cx - labelWidth('REQUIREMENT', 12, 12) / 2} y="10" width={labelWidth('REQUIREMENT', 12, 12)} height="44" fill={PAPER} stroke={INK} strokeWidth="3" />
          <Lbl x={cx} y="38" textAnchor="middle" className="lbl-ink lbl-small">
            REQUIREMENT
          </Lbl>
        </g>
        {pods.map((p) => (
          <g key={p.id}>
            <path d={`M${cx} ${cy} L${p.x} ${p.y}`} pathLength={1} className="draw" stroke={GREEN} strokeWidth="2.5" fill="none" style={step(2)} />
            <path d={`M${p.x - 14} ${p.y} L${cx - 14} ${cy}`} pathLength={1} className="draw" stroke={ORANGE} strokeWidth="2.5" fill="none" style={step(4)} />
            <rect x={p.x - 62} y={p.y - 30} width="124" height="60" fill={INK} stroke={GREEN} strokeWidth="2.5" />
            <rect x={p.x - 52} y={p.y - 20} width="104" height="24" fill={GREEN} className="reveal pod-screen" style={step(3)} />
            <Lbl x={p.x} y={p.y + 22} textAnchor="middle" className="lbl-small">
              {p.label}
            </Lbl>
          </g>
        ))}
        {/* Orchestrator core */}
        <circle cx={cx} cy={cy} r="78" fill={INK} stroke={GREEN} strokeWidth="4" />
        <circle cx={cx} cy={cy} r="54" fill="none" stroke={GREEN} strokeWidth="2" strokeDasharray="8 6" className="spin" style={{ transformOrigin: `${cx}px ${cy}px` }} />
        <circle cx={cx} cy={cy} r="30" fill={GREEN} className="reveal" style={step(1)} />
        <Lbl x={cx} y={cy + 110} textAnchor="middle" className="lbl-green">
          ORCHESTRATOR
        </Lbl>
        <ellipse cx={cx} cy={cy} rx="120" ry="24" fill="none" stroke={PAPER} strokeWidth="3" className="reveal scanner" style={step(5)} />
        {/* The engineer */}
        <g style={step(6)}>
          <circle cx={cx} cy="690" r="26" fill={INK} stroke={PAPER} strokeWidth="3" />
          <path d={`M${cx - 50} 800 Q${cx} 700 ${cx + 50} 800Z`} fill={INK} stroke={PAPER} strokeWidth="3" />
          <path d={`M${cx} ${cy + 78} L${cx} 660`} pathLength={1} className="draw" stroke={ORANGE} strokeWidth="3" fill="none" />
          <g className="reveal stamp-pop">
            <rect x={cx + 70} y="680" width="250" height="52" fill="none" stroke={RED} strokeWidth="4" transform={`rotate(-7 ${cx + 195} 706)`} />
            <Lbl x={cx + 195} y="716" textAnchor="middle" className="lbl-big lbl-red" transform={`rotate(-7 ${cx + 195} 706)`}>
              FINAL DECISION
            </Lbl>
          </g>
        </g>
      </g>
      <g className="par-near">
        <Ground y={830} fill="#050705" />
      </g>
    </Plate>
  );
}

/* 08 — Archive: filing cabinets; the current category's drawer slides out. */
function ArchivePlate() {
  return (
    <Plate id="archive" index={7} focal="left">
      <rect width="1600" height="900" fill="url(#sky-paper)" />
      <rect className="par-far" x="0" y="0" width="1600" height="900" fill="url(#halftone)" opacity="0.07" />
      <Lbl x="70" y="150" className="lbl-big lbl-ink par-far" fontSize="44">
        TECHNICAL INVENTORY
      </Lbl>
      <g className="par-mid">
        {technologies.map((c, k) => {
          const x = 60 + k * 104;
          return (
            <g key={c.id} style={focus(k)}>
              <rect x={x} y="250" width="92" height="510" fill={PAPER} stroke={INK} strokeWidth="4" />
              {[0, 1, 2, 3].map((d) => (
                <rect key={d} x={x + 8} y={262 + d * 124} width="76" height="112" fill="none" stroke={INK} strokeWidth="2.5" />
              ))}
              <g className="drawer">
                <rect x={x + 8} y="262" width="76" height="112" fill={INK} />
                <rect x={x + 30} y="300" width="32" height="10" fill={PAPER} />
                <Lbl x={x + 46} y="350" textAnchor="middle" className="lbl-big" fontSize="30">
                  {c.code}
                </Lbl>
              </g>
              <path d={`M${x + 30} 230 l10 12 l22 -26`} stroke={RED} strokeWidth="5" fill="none" className="reveal" />
            </g>
          );
        })}
      </g>
      <g className="par-near">
        <rect x="-50" y="760" width="1700" height="540" fill={INK} />
        <path d="M0 770 L1600 770" stroke={RED} strokeWidth="5" />
      </g>
    </Plate>
  );
}

/* 09 — Contact: a radio telescope at sunset sends the final transmission. */
function ContactPlate() {
  return (
    <Plate id="contact" index={8}>
      <rect width="1600" height="900" fill="url(#sky-dusk)" />
      <g className="par-far">
        <circle cx="800" cy="600" r="210" fill={RED} />
        <circle cx="800" cy="600" r="210" fill="url(#halftone)" opacity="0.25" />
      </g>
      <g className="par-mid">
        <g className="signal">
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${1150 - 60 - i * 50} ${330 - i * 40} Q1150 ${250 - i * 60} ${1150 + 60 + i * 50} ${330 - i * 40}`} fill="none" stroke={PAPER} strokeWidth="4" className={`wave wave-${i}`} />
          ))}
        </g>
        <path d="M1050 450 Q1150 300 1260 420 Z" fill={INK} />
        <path d="M1150 400 L1120 760 L1190 760Z" fill={INK} />
        <line x1="1150" y1="400" x2="1150" y2="330" stroke={INK} strokeWidth="6" />
        <path d="M420 760 L440 470 L460 760Z" fill={INK} />
        <line x1="440" y1="470" x2="440" y2="420" stroke={INK} strokeWidth="4" />
        <circle cx="440" cy="416" r="6" fill={RED} className="blink" />
      </g>
      <g className="par-near">
        <Ground y={760} />
      </g>
    </Plate>
  );
}

export const plates: ReactNode[] = [
  <BootPlate key="boot" />,
  <IdentityPlate key="identity" />,
  <CareerPlate key="career" />,
  <SaasPlate key="saas" />,
  <MobilePlate key="mobile" />,
  <IntegrationsPlate key="integrations" />,
  <AiPlate key="ai" />,
  <ArchivePlate key="archive" />,
  <ContactPlate key="contact" />,
];
