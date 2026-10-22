/**
 * Active visual universe. Both universes render the same professional content;
 * only presentation differs. The value lives on <html data-universe> (set before
 * first paint by the inline script in index.html) and in localStorage.
 */
export type Universe = 'anime' | 'cyberpunk';

export const DEFAULT_UNIVERSE: Universe = 'cyberpunk';
export const UNIVERSE_STORAGE_KEY = 'jn-portfolio:universe';

export const universeLabels: Record<Universe, string> = {
  anime: 'Retro Anime',
  cyberpunk: 'Cyberpunk',
};

export const isUniverse = (value: unknown): value is Universe => value === 'anime' || value === 'cyberpunk';

export const otherUniverse = (u: Universe): Universe => (u === 'anime' ? 'cyberpunk' : 'anime');

export function readStoredUniverse(): Universe {
  try {
    const stored = localStorage.getItem(UNIVERSE_STORAGE_KEY);
    return isUniverse(stored) ? stored : DEFAULT_UNIVERSE;
  } catch {
    return DEFAULT_UNIVERSE;
  }
}

function persist(u: Universe) {
  try {
    localStorage.setItem(UNIVERSE_STORAGE_KEY, u);
  } catch {
    /* storage unavailable: the choice lasts for this page view only */
  }
}

function initial(): Universe {
  if (typeof document === 'undefined') return DEFAULT_UNIVERSE;
  const fromDom = document.documentElement.dataset.universe;
  return isUniverse(fromDom) ? fromDom : readStoredUniverse();
}

type Listener = () => void;
let current: Universe = initial();
const listeners = new Set<Listener>();

if (typeof document !== 'undefined') document.documentElement.dataset.universe = current;

export const universeStore = {
  get: () => current,
  set(next: Universe) {
    if (next === current) return;
    current = next;
    document.documentElement.dataset.universe = next;
    persist(next);
    listeners.forEach((l) => l());
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** Test helper: re-read the DOM/storage as if the page had just loaded. */
  reset() {
    delete document.documentElement.dataset.universe;
    current = initial();
    document.documentElement.dataset.universe = current;
    listeners.forEach((l) => l());
  },
};
