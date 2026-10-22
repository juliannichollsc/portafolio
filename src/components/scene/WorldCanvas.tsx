import { Canvas } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { world } from '../../animation/worldState';
import type { QualityProfile } from '../../utils/deviceCapabilities';
import { WorldScene } from './WorldScene';

export interface WorldCanvasProps {
  profile: QualityProfile;
  reducedMotion: boolean;
  /** False while another universe is shown: rendering stops, resources stay loaded. */
  active?: boolean;
  /** Called if the GL context is lost; the page falls back to the static backdrop. */
  onFailure: () => void;
}

/** Fixed, decorative WebGL layer. Lazy-loaded so the page content never waits for Three.js. */
export default function WorldCanvas({ profile, reducedMotion, active = true, onFailure }: WorldCanvasProps) {
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      world.invalidate = () => {};
    },
    [],
  );

  return (
    <div ref={wrapper} className="world-canvas" aria-hidden="true">
      <Canvas
        dpr={profile.dpr}
        flat
        frameloop={!active ? 'never' : reducedMotion ? 'demand' : 'always'}
        gl={{ antialias: profile.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
        camera={{ fov: 55, near: 0.5, far: 2400, position: [world.px, world.py, world.pz] }}
        onCreated={({ gl, invalidate }) => {
          world.invalidate = () => invalidate();
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            onFailure();
          });
          if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('worldDebug')) {
            (window as unknown as Record<string, unknown>).__renderer = gl;
          }
          requestAnimationFrame(() => wrapper.current?.setAttribute('data-ready', 'true'));
        }}
      >
        <WorldScene profile={profile} />
      </Canvas>
    </div>
  );
}
