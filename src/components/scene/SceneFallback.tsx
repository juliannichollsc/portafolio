/**
 * CSS-only backdrop shown while the 3D layer loads, when WebGL is unavailable,
 * or if the scene fails. Same palette and horizon, no motion.
 */
export function SceneFallback({ reason }: { reason?: 'loading' | 'unsupported' | 'error' }) {
  return (
    <div className="scene-fallback" data-reason={reason} aria-hidden="true">
      <div className="scene-fallback__sun" />
      <div className="scene-fallback__grid" />
    </div>
  );
}
