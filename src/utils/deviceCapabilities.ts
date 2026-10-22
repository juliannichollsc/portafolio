export type QualityTier = 'high' | 'medium' | 'low';

export interface QualityProfile {
  tier: QualityTier;
  dpr: [number, number];
  particles: number;
  towers: number;
  bloom: boolean;
  antialias: boolean;
}

const PROFILES: Record<QualityTier, Omit<QualityProfile, 'tier'>> = {
  high: { dpr: [1, 1.75], particles: 3200, towers: 300, bloom: true, antialias: false },
  medium: { dpr: [1, 1.5], particles: 1800, towers: 190, bloom: false, antialias: true },
  low: { dpr: [1, 1.25], particles: 800, towers: 110, bloom: false, antialias: true },
};

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

interface NavigatorHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** Coarse, conservative heuristics. We never try to max out quality. */
export function detectQualityTier(): QualityTier {
  const nav = navigator as Navigator & NavigatorHints;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const width = Math.min(window.innerWidth, window.screen?.width ?? window.innerWidth);
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  if (nav.connection?.saveData || memory <= 2 || (coarse && width < 768)) return 'low';
  if (coarse || width < 1100 || cores <= 4 || memory <= 4) return 'medium';
  return 'high';
}

export function qualityProfile(tier: QualityTier = detectQualityTier()): QualityProfile {
  const forced = new URLSearchParams(window.location.search).get('quality');
  const resolved = forced === 'high' || forced === 'medium' || forced === 'low' ? forced : tier;
  return { tier: resolved, ...PROFILES[resolved] };
}
