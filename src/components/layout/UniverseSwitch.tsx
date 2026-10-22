import { otherUniverse, universeLabels, type Universe } from '../../universe/universe';

interface UniverseSwitchProps {
  universe: Universe;
  onReroll: () => void;
}

/** REROLL button + always-visible active-universe indicator (state, not a destination). */
export function UniverseSwitch({ universe, onReroll }: UniverseSwitchProps) {
  const next = universeLabels[otherUniverse(universe)];
  return (
    <div className="universe-switch" data-universe-current={universe}>
      <button type="button" className="reroll" onClick={onReroll} aria-label={`Reroll universe: switch to ${next}`} title={`Switch to ${next}`}>
        <span className="reroll__text">REROLL</span>
        <span className="reroll__glyph" aria-hidden="true">
          ◈
        </span>
      </button>
      <p className="universe-indicator" role="status" aria-live="polite">
        <span className="universe-indicator__dot" aria-hidden="true" />
        <span className="visually-hidden">Active universe: </span>
        <span className="universe-indicator__long">{universeLabels[universe].toUpperCase()}</span>
        <span className="universe-indicator__short" aria-hidden="true">
          {universe === 'anime' ? 'ANIME' : 'CYBER'}
        </span>
      </p>
    </div>
  );
}
