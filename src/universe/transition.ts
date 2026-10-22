import { gsap } from 'gsap';
import { universeLabels, type Universe } from './universe';

export interface UniverseTransitionOptions {
  overlay: HTMLElement | null;
  to: Universe;
  reducedMotion: boolean;
  /** Swaps the universe while the overlay covers the page. Called exactly once. */
  swap: () => void;
}

/**
 * Plays the REROLL transition (~0.8 s): cover → swap → reveal.
 *  - to Cyberpunk: analog interference — horizontal signal bands close in, a scanline reveals the city.
 *  - to Retro Anime: cinematic wipe — a manga panel slides across.
 *  - reduced motion: a short opacity cross-fade.
 * Always resolves, and always swaps, even if the animation is interrupted or throws.
 */
export function runUniverseTransition({ overlay, to, reducedMotion, swap }: UniverseTransitionOptions): Promise<void> {
  let swapped = false;
  const doSwap = () => {
    if (swapped) return;
    swapped = true;
    swap();
  };

  if (!overlay) {
    doSwap();
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const finish = () => {
      doSwap();
      gsap.set(overlay, { autoAlpha: 0 });
      overlay.removeAttribute('data-to');
      resolve();
    };
    try {
      overlay.dataset.to = to;
      overlay.dataset.mode = reducedMotion ? 'fade' : to === 'cyberpunk' ? 'signal' : 'wipe';
      const name = overlay.querySelector<HTMLElement>('.ut-label__name');
      if (name) name.textContent = universeLabels[to];
      const label = overlay.querySelector('.ut-label');
      const tl = gsap.timeline({ onComplete: finish, onInterrupt: finish });
      tl.set(overlay, { autoAlpha: 1 });

      if (reducedMotion) {
        tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.12 }).call(doSwap).to(overlay, { opacity: 0, duration: 0.18 }, '+=0.05');
      } else if (to === 'cyberpunk') {
        const bands = overlay.querySelectorAll('.ut-band');
        tl.fromTo(
          bands,
          { scaleX: 0, transformOrigin: (i: number) => (i % 2 ? '0% 50%' : '100% 50%') },
          { scaleX: 1, duration: 0.24, ease: 'power3.in', stagger: 0.018 },
        )
          .fromTo(label, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.16 }, 0.1)
          .call(doSwap)
          .to(bands, { scaleX: 0, transformOrigin: (i: number) => (i % 2 ? '100% 50%' : '0% 50%'), duration: 0.26, ease: 'power3.out', stagger: 0.018 }, '+=0.04')
          .fromTo(overlay.querySelector('.ut-scan'), { yPercent: -100, autoAlpha: 1 }, { yPercent: 100, autoAlpha: 0.6, duration: 0.34, ease: 'none' }, '<')
          .to(label, { autoAlpha: 0, duration: 0.14 }, '<0.08');
      } else {
        const wipe = overlay.querySelector('.ut-wipe');
        tl.fromTo(wipe, { xPercent: -135 }, { xPercent: 0, duration: 0.34, ease: 'power3.in' })
          .fromTo(label, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.16)
          .call(doSwap)
          .to(wipe, { xPercent: 135, duration: 0.38, ease: 'power3.out' }, '+=0.06')
          .to(label, { autoAlpha: 0, duration: 0.14 }, '<0.04');
      }
    } catch (error) {
      console.warn('[universe] transition failed, switching directly:', error);
      finish();
    }
  });
}
