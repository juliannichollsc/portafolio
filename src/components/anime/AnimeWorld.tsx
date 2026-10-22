import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { stepCounts } from '../../animation/animationConfig';
import { clamp01, smoothstep, stepPosition, stepReveal, world } from '../../animation/worldState';
import { sections } from '../../content/navigation';
import { AnimeDefs } from './animeKit';
import { plates } from './plates';

/** Plate i fades in as section i arrives and hands over during the inter-section wipe. */
export function platePresence(time: number, i: number, last: number): number {
  const enter = i === 0 ? 1 : smoothstep(i - 0.18, i - 0.02, time);
  const leave = i === last ? 0 : smoothstep(i + 0.82, i + 0.98, time);
  return enter * (1 - leave);
}

/** Position of the manga-panel wipe that sweeps across between sections (0 → 1, or -1 when idle). */
export function wipeProgress(time: number, last: number): number {
  const boundary = Math.round(time);
  if (boundary < 1 || boundary > last) return -1;
  // Finishes just before arrival, so a section never rests with the wipe on screen.
  const p = (time - (boundary - 0.2)) / 0.18;
  return p > 0 && p < 1 ? p : -1;
}

/**
 * Retro Anime world: layered SVG plates behind the content. It owns no
 * timeline of its own — it reads the same scroll-mapped `world.time` as the
 * Cyberpunk scene, so it is deterministic and reverses exactly on scroll-up.
 */
export function AnimeWorld() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const plateEls = Array.from(el.querySelectorAll<SVGSVGElement>('[data-plate]'));
    const wipe = el.querySelector<HTMLElement>('.anime-wipe');
    const last = sections.length - 1;
    let lastTime = Number.NaN;

    const render = () => {
      const t = world.time;
      if (t === lastTime) return;
      lastTime = t;
      el.style.setProperty('--g', (t / last).toFixed(4));
      plateEls.forEach((plate, i) => {
        const presence = platePresence(t, i, last);
        const visible = presence > 0.001;
        plate.style.visibility = visible ? 'visible' : 'hidden';
        if (!visible) return;
        const n = stepCounts[sections[i]!.id];
        const s = plate.style;
        s.setProperty('--pr', presence.toFixed(4));
        s.setProperty('--p', clamp01(t - i).toFixed(4));
        if (n > 0) {
          const pos = stepPosition(t, i, n);
          s.setProperty('--track', clamp01(pos / Math.max(1, n - 1)).toFixed(4));
          for (let k = 0; k < n; k++) {
            s.setProperty(`--s${k}`, stepReveal(t, i, n, k).toFixed(4));
            s.setProperty(`--f${k}`, (1 - smoothstep(0, 1.1, Math.abs(pos - k))).toFixed(4));
          }
        }
      });
      if (wipe) {
        const w = wipeProgress(t, last);
        wipe.style.visibility = w < 0 ? 'hidden' : 'visible';
        if (w >= 0) wipe.style.setProperty('--w', w.toFixed(4));
      }
    };

    render();
    gsap.ticker.add(render);
    return () => gsap.ticker.remove(render);
  }, []);

  return (
    <div ref={root} className="anime-world" aria-hidden="true">
      <AnimeDefs />
      <div className="anime-plates">{plates}</div>
      <div className="anime-wipe">
        <span />
      </div>
      <div className="anime-grain" />
      <div className="anime-scan" />
    </div>
  );
}
