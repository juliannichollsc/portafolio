import type { Ref } from 'react';

const BANDS = 8;

/** Full-screen overlay animated by universe/transition.ts. Purely decorative. */
export function UniverseTransition({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="universe-transition" aria-hidden="true">
      <div className="ut-bands">
        {Array.from({ length: BANDS }, (_, i) => (
          <i key={i} className="ut-band" />
        ))}
      </div>
      <div className="ut-scan" />
      <div className="ut-wipe">
        <span className="ut-wipe__stripe" />
      </div>
      <p className="ut-label">
        <span className="ut-label__kicker">REROLL //</span>
        <span className="ut-label__name" />
      </p>
    </div>
  );
}
