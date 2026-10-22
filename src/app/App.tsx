import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createScrollDirector, type ScrollDirector } from '../animation/scrollDirector';
import { world } from '../animation/worldState';
import { AnimeWorld } from '../components/anime/AnimeWorld';
import { Navigation } from '../components/layout/Navigation';
import { RecruiterBrief } from '../components/layout/RecruiterBrief';
import { SectionRail } from '../components/layout/SectionRail';
import { UniverseTransition } from '../components/layout/UniverseTransition';
import { SceneErrorBoundary } from '../components/scene/SceneErrorBoundary';
import { SceneFallback } from '../components/scene/SceneFallback';
import { sections } from '../content/navigation';
import { commissionTools, integrationNetwork, mobileEngineering } from '../content/projects';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AILaboratory } from '../sections/AILaboratory';
import { AnimeHero } from '../sections/AnimeHero';
import { BootSequence } from '../sections/BootSequence';
import { CareerTimeline } from '../sections/CareerTimeline';
import { Contact } from '../sections/Contact';
import { FeaturedProject } from '../sections/FeaturedProject';
import { Identity } from '../sections/Identity';
import { TechnologyArchive } from '../sections/TechnologyArchive';
import { runUniverseTransition } from '../universe/transition';
import { otherUniverse, universeStore } from '../universe/universe';
import { useUniverse } from '../universe/useUniverse';
import { hasWebGL, qualityProfile } from '../utils/deviceCapabilities';

gsap.registerPlugin(ScrollTrigger, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

const WorldCanvas = lazy(() => import('../components/scene/WorldCanvas'));

type SceneStatus = 'waiting' | 'ready' | 'unsupported' | 'failed';

const SCROLL_KEY = 'jn-portfolio:scroll';

function readSavedScroll(): number | null {
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    const value = raw === null ? NaN : Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

function writeSavedScroll(value: number) {
  try {
    sessionStorage.setItem(SCROLL_KEY, String(Math.round(value)));
  } catch {
    /* storage unavailable (private mode): reload simply starts at the hash or the top */
  }
}

/** Keeps the address bar on the current scene without adding history entries. */
function syncHash(index: number) {
  const id = sections[index]?.id;
  if (!id) return;
  const hash = index === 0 ? '' : `#${id}`;
  if (window.location.hash === hash) return;
  history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}${hash}`);
}

export function App() {
  const reducedMotion = useReducedMotion();
  const main = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const brief = useRef<HTMLDialogElement>(null);
  const quality = useMemo(() => qualityProfile(), []);
  const [scene, setScene] = useState<SceneStatus>(() => (hasWebGL() ? 'waiting' : 'unsupported'));
  const universe = useUniverse();
  const cyberpunk = universe === 'cyberpunk';
  // Three.js is only loaded once the Cyberpunk universe has been visited; afterwards it
  // stays mounted but paused while Retro Anime is active.
  const [cyberpunkVisited, setCyberpunkVisited] = useState(cyberpunk);
  if (cyberpunk && !cyberpunkVisited) setCyberpunkVisited(true);
  const director = useRef<ScrollDirector | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const switching = useRef(false);
  const pendingTime = useRef<number | null>(null);

  // Mount the 3D layer once fonts are in (canvas labels use them, and layout is stable).
  useEffect(() => {
    if (scene !== 'waiting') return;
    let cancelled = false;
    const ready = document.fonts?.ready ?? Promise.resolve();
    ready.then(() => !cancelled && setScene('ready'));
    return () => {
      cancelled = true;
    };
  }, [scene]);

  // Initial position. Deep links: the target did not exist when the browser parsed the URL.
  // Reloads / history loads: the browser cannot restore a position inside content React has
  // not rendered yet, so the last position is restored explicitly.
  useLayoutEffect(() => {
    const navigation = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
    const restoring = navigation?.type === 'reload' || navigation?.type === 'back_forward';
    const id = window.location.hash.slice(1);
    const target = id ? document.getElementById(id) : null;
    const saved = restoring ? readSavedScroll() : null;

    const place = () => {
      if (saved !== null) window.scrollTo({ top: saved, behavior: 'instant' });
      else target?.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    if (saved === null && !target) return;
    place();
    const placedAt = window.scrollY;
    // Fonts can shift layout; re-align unless the visitor already moved.
    document.fonts?.ready.then(() => Math.abs(window.scrollY - placedAt) < 2 && place());
  }, []);

  useEffect(() => {
    const save = () => writeSavedScroll(window.scrollY);
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, []);

  // The scroll director: scroll position → world timeline.
  useEffect(() => {
    const instance = createScrollDirector({
      state: world,
      reducedMotion,
      progressBar: progress.current,
      onSectionChange: syncHash,
    });
    director.current = instance;
    if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('worldDebug')) {
      (window as unknown as Record<string, unknown>).__world = {
        world,
        director: instance,
        triggers: () => ScrollTrigger.getAll().length,
        universe: () => universeStore.get(),
      };
    }
    // <details> and font loading change the page height: re-measure every marker.
    const refresh = () => ScrollTrigger.refresh();
    document.addEventListener('toggle', refresh, true);
    document.fonts?.ready.then(refresh);
    return () => {
      document.removeEventListener('toggle', refresh, true);
      instance.destroy();
      director.current = null;
    };
  }, [reducedMotion]);

  // Scrubbed (therefore reversible) content reveals. Cyberpunk: panels rise and fade in.
  // Retro Anime: panels are "laid onto the page" with a slight tilt, like manga frames.
  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el, i) => {
        const from = cyberpunk ? { opacity: 0, y: 28 } : { opacity: 0, y: 44, rotation: i % 2 ? 2.2 : -2.2, scale: 0.96 };
        const to = cyberpunk ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, rotation: 0, scale: 1, transformOrigin: '20% 0%' };
        gsap.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger: el, start: 'top 94%', end: 'top 72%', scrub: true } });
      });
    },
    { scope: main, dependencies: [reducedMotion, cyberpunk], revertOnUpdate: true },
  );

  // After a universe swap: re-measure every trigger, then put the visitor back at the same
  // point of the narrative (section heights can differ slightly between universes).
  useLayoutEffect(() => {
    const time = pendingTime.current;
    if (time === null) return;
    pendingTime.current = null;
    ScrollTrigger.refresh();
    const target = director.current?.scrollForTime(time);
    if (target !== undefined) window.scrollTo({ top: target, behavior: 'instant' });
  }, [universe]);

  const reroll = useCallback(() => {
    if (switching.current) return;
    switching.current = true;
    const to = otherUniverse(universeStore.get());
    runUniverseTransition({
      overlay: overlay.current,
      to,
      reducedMotion,
      swap: () => {
        pendingTime.current = director.current?.expectedTime() ?? null;
        universeStore.set(to);
      },
    }).finally(() => {
      switching.current = false;
    });
  }, [reducedMotion]);

  const openBrief = useCallback(() => brief.current?.showModal(), []);
  const sceneFailed = useCallback(() => setScene('failed'), []);

  return (
    <>
      <a className="skip-link" href="#identity">
        Skip to content
      </a>
      <Navigation onOpenBrief={openBrief} progressRef={progress} universe={universe} onReroll={reroll} />
      <SectionRail />

      {cyberpunkVisited && (
        <div className="world-layer" data-scene={scene} data-active={cyberpunk}>
          <SceneFallback reason={scene === 'unsupported' ? 'unsupported' : scene === 'failed' ? 'error' : 'loading'} />
          {scene === 'ready' && (
            <SceneErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <WorldCanvas profile={quality} reducedMotion={reducedMotion} active={cyberpunk} onFailure={sceneFailed} />
              </Suspense>
            </SceneErrorBoundary>
          )}
          <div className="world-overlay" />
        </div>
      )}
      {!cyberpunk && <AnimeWorld />}

      <main id="main" ref={main}>
        {cyberpunk ? (
          <BootSequence reducedMotion={reducedMotion} onOpenBrief={openBrief} />
        ) : (
          <AnimeHero reducedMotion={reducedMotion} onOpenBrief={openBrief} />
        )}
        <Identity />
        <CareerTimeline />
        <FeaturedProject project={commissionTools} code="SAAS ENGINEERING" side="right" accent="magenta" />
        <FeaturedProject project={mobileEngineering} code="MOBILE ENGINEERING" side="left" accent="magenta" />
        <FeaturedProject project={integrationNetwork} code="ENTERPRISE INTEGRATIONS" side="right" accent="amber" />
        <AILaboratory />
        <TechnologyArchive />
        <Contact />
      </main>

      <RecruiterBrief ref={brief} />
      <UniverseTransition ref={overlay} />
    </>
  );
}
