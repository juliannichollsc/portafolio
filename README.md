# Julian Nicholls — Engineering Digital Worlds

An immersive, scroll-driven portfolio. The visitor travels through one procedural
cyberpunk world (boot → identity district → career highway → commission engine →
mobile signal map → integration network → AI lab → technology archive → final
transmission). All professional content is semantic HTML; the WebGL world is a
decorative, lazily-loaded layer.

## Commands

```bash
npm install
npm run dev          # Vite dev server
npm run build        # typecheck + production build into dist/
npm run preview      # serve dist/ on :4173
npm run typecheck
npm run lint
npm test             # Vitest unit/integration tests
npm run test:e2e     # Playwright (needs `npm run build` first; uses the system Chrome)
```

Debug helpers (also in production builds): `?worldDebug` exposes `window.__world`
(world state, scroll director, trigger count) and `window.__renderer`;
`?quality=high|medium|low` forces a rendering tier.

## Configuration

| Variable        | Purpose                                                                      |
| --------------- | ---------------------------------------------------------------------------- |
| `VITE_SITE_URL` | Production origin, no trailing slash. Enables canonical, `og:url`, `og:image`. |

Copy `.env.example` to `.env` once the domain is known. No deployment is configured.

## Architecture

```
src/
  app/App.tsx                 shell: navigation, world layer, sections, scroll director wiring
  content/                    all professional facts (typed data, no presentation)
  animation/
    animationConfig.ts        THE timeline contract: sections, steps, camera + environment keyframes
    scrollMapping.ts          pure scroll ↔ time piecewise-linear mapping (unit-tested)
    worldTimeline.ts          paused GSAP master timeline (single owner of camera/environment)
    scrollDirector.ts         ScrollTrigger → timeline playhead; DOM markers; reduced-motion mode
    worldState.ts             mutable per-frame state + pure reveal helpers
  components/scene/           React Three Fiber world (lazy chunk)
    zones/                    one module per narrative zone
  components/layout, ui/      navigation, rail, recruiter brief, panels, actions
  sections/                   one component per scene (HTML content)
  styles/                     tokens.css (design system), global, layout, sections
build/seo.ts                  pre-renders <head> SEO tags + a static profile into index.html
```

### How scroll drives the world

1. The world is a function of one number, `time ∈ [0, 8.5]`. Section *i* is reached at
   `time = i`; its narrative steps sit inside `(i, i + 1)` (`stepTime()`).
2. The scroll director measures DOM markers — each section and each `[data-world-step]`
   element — and builds a piecewise-linear map from scroll offset to `time`. The 3D steps
   therefore stay aligned with the text whatever height the content renders at.
3. A paused GSAP timeline (`fromTo` tweens between keyframes) owns camera and
   environment values. Scroll only moves its playhead (with a short catch-up tween), so
   the same scroll position always renders the same state — forward or backward.
4. Zones read `world.time` in `useFrame` and derive reveals with pure helpers
   (`stepReveal`, `zonePresence`). No React state changes per frame.
5. Reduced motion: no camera travel — the playhead jumps to each section's fully revealed
   resting framing, ambient motion stops and the canvas renders on demand.

Ownership: GSAP → camera/environment + scrubbed DOM reveals; React → structure and
content; Three.js/R3F → rendering; CSS → layout and simple presentation.

Deep links, reload and history: hash targets are scrolled to after mount; reload and
back/forward loads restore the last scroll position explicitly (sessionStorage), and
in-page back/forward uses native restoration. The URL hash follows the active scene via
`replaceState` (no extra history entries).

### Performance

- Initial JS ≈ 131 kB gzip; the Three.js world (≈ 276 kB gzip) loads lazily after fonts.
- Tiers (`utils/deviceCapabilities.ts`): DPR cap, particle/tower counts, bloom only on high.
- Zones outside the camera window are culled; archive monoliths and city towers are instanced.
- Measured in headless Chrome/SwiftShader at 1440×900 (`?quality=medium`): 20–82 draw
  calls per frame across the journey, < 5.5k triangles. FPS was **not** measured (software
  rendering is not representative); no Lighthouse audit has been run.

## Content sources and accuracy

Facts come from the 2026 English CVs (`~/Descargas/JNC-CV-English-2026.pdf`, the Sep-01
and Oct-07 variants) and the portfolio brief. The downloadable CV is the real
`JNC-CV-English-2026.pdf`, copied to `public/cv/Julian-Nicholls-CV-2026.pdf`.
The phone number in the CV is intentionally **not** published on the site.

Unresolved conflicts — please confirm:

| Item                          | Sources disagree                                                                 | Used           |
| ----------------------------- | -------------------------------------------------------------------------------- | -------------- |
| HomePower start date          | Brief: Jul 2024 · all CVs: Jul 2025 (Smart Solutions ends Jun 2025)               | Jul 2025       |
| AI Engineer (freelance) start | Sep-01 CV: Aug 2025 · Sep-22 and Oct-07 CVs: Aug 2026                             | Aug 2026       |
| GitHub handle                 | Oct-07 CV: `jnichollsc` (does not exist) · other CVs: `juliannichollsc` (verified) | juliannichollsc |

LinkedIn (`/in/jnichollsc/`) returns a redirect to the login wall for anonymous requests,
so it could not be fully verified automatically.

No metrics, client names, screenshots or outcomes were invented. Architecture scale
figures (≈13 HTTP modules, 30+ entity modules, 45+ tables) are labelled as scale, not
performance. The 3D scenes are explanatory models, labelled as such.
