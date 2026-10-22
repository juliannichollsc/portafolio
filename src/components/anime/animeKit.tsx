import type { CSSProperties, ReactNode, SVGProps } from 'react';

/**
 * Retro Anime art kit. Ink-and-paper palette (mirrors styles/anime.css):
 *  ink #14110d · paper #efe6d2 · emergency red #d8372a · burnt orange #e2742b
 *  terminal green #7fd66a · industrial gray #4a4640
 * Plates are driven by CSS custom properties written by AnimeWorld:
 *  --pr presence · --p local progress · --sK step reveal · --fK step focus · --track 0..1
 */
export const INK = '#14110d';
export const INK_2 = '#241f19';
export const PAPER = '#efe6d2';
export const PAPER_2 = '#d9ccb1';
export const RED = '#d8372a';
export const ORANGE = '#e2742b';
export const GREEN = '#7fd66a';
export const GRAY = '#4a4640';
export const STEEL = '#6d675e';

/** `--r` drives `.draw` (stroke reveal) and `.reveal` (opacity) elements. */
export const step = (k: number): CSSProperties => ({ ['--r' as string]: `var(--s${k}, 0)` });
export const focus = (k: number): CSSProperties => ({ ['--fo' as string]: `var(--f${k}, 0)`, ['--r' as string]: `var(--s${k}, 0)` });

/**
 * Width of a label box that fits `text` in the mono label font
 * (JetBrains Mono: 0.6em advance + 0.08em letter-spacing per character).
 */
export const labelWidth = (text: string, fontSize = 15, padding = 14) => Math.ceil(text.length * fontSize * 0.68 + padding * 2);

export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PlateProps {
  id: string;
  index: number;
  children: ReactNode;
  /** Where the illustration's focal point sits; the text column takes the other side. */
  focal?: 'left' | 'right' | 'center';
}

export function Plate({ id, index, children, focal = 'center' }: PlateProps) {
  const align = focal === 'left' ? 'xMinYMax' : focal === 'right' ? 'xMaxYMax' : 'xMidYMax';
  return (
    <svg className="plate" data-plate={id} data-index={index} viewBox="0 0 1600 900" preserveAspectRatio={`${align} slice`} focusable="false">
      {children}
    </svg>
  );
}

/** Procedural cel-shaded skyline: flat front face + a lighter side face, a few warning lights. */
export function Skyline({ seed, y, height, color, side, lights, from = 0, to = 1600 }: {
  seed: number;
  y: number;
  height: number;
  color: string;
  side: string;
  lights?: string;
  from?: number;
  to?: number;
}) {
  const rand = seeded(seed);
  const blocks: ReactNode[] = [];
  let x = from;
  let i = 0;
  while (x < to) {
    const w = 30 + rand() * 70;
    const h = height * (0.35 + rand() * 0.65);
    const top = y - h;
    blocks.push(
      <g key={i++}>
        <rect x={x} y={top} width={w} height={h + 2} fill={color} />
        <rect x={x + w * 0.72} y={top} width={w * 0.28} height={h + 2} fill={side} />
        {lights && rand() > 0.55 && <rect x={x + w * 0.4} y={top - 6} width={4} height={6} fill={lights} className="blink" />}
      </g>,
    );
    x += w + rand() * 6;
  }
  return <g>{blocks}</g>;
}

export const Lbl = ({ children, className = '', ...rest }: SVGProps<SVGTextElement>) => (
  <text className={`lbl ${className}`} {...rest}>
    {children}
  </text>
);

/** Hatched shadow pattern + halftone screen tone, shared by every plate. */
export function AnimeDefs() {
  return (
    <svg className="anime-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="halftone" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.6" fill={INK} />
        </pattern>
        <pattern id="halftone-paper" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="4.5" cy="4.5" r="1.5" fill={PAPER} />
        </pattern>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={INK} strokeWidth="2" />
        </pattern>
        <linearGradient id="sky-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0b08" />
          <stop offset="0.45" stopColor="#7a1d14" />
          <stop offset="0.75" stopColor={RED} />
          <stop offset="1" stopColor={ORANGE} />
        </linearGradient>
        <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0a09" />
          <stop offset="1" stopColor="#2a2520" />
        </linearGradient>
        <linearGradient id="sky-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={PAPER} />
          <stop offset="1" stopColor={PAPER_2} />
        </linearGradient>
        <linearGradient id="sky-overcast" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b2824" />
          <stop offset="0.7" stopColor={STEEL} />
          <stop offset="0.86" stopColor={ORANGE} />
          <stop offset="1" stopColor="#3a1d16" />
        </linearGradient>
        <linearGradient id="sky-lab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070b07" />
          <stop offset="1" stopColor="#14241a" />
        </linearGradient>
        <radialGradient id="alarm" cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor={RED} stopOpacity="0.55" />
          <stop offset="1" stopColor={RED} stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
