import { SectionShell } from '../components/layout/SectionShell';
import { Panel } from '../components/ui/Panel';
import { SectionHeader } from '../components/ui/SectionHeader';
import { sectionIndex } from '../content/navigation';
import { techLevelOrder, techLevels, technologies } from '../content/technologies';

/** Scene 08. One archive row per category; each row is also a camera stop in front of its cluster. */
export function TechnologyArchive() {
  return (
    <SectionShell id="archive" side="right" className="archive">
      <SectionHeader
        id="archive"
        index={sectionIndex.archive}
        code="TECHNOLOGY ARCHIVE"
        title="The technical inventory"
        lead="Grouped by how I have actually used each technology, not by a made-up skill score."
      />
      <Panel as="dl" className="legend" data-reveal>
        {techLevelOrder.map((level) => (
          <div key={level} data-level={level}>
            <dt>
              <span className="legend__swatch" aria-hidden="true" />
              {techLevels[level].label}
            </dt>
            <dd>{techLevels[level].description}</dd>
          </div>
        ))}
      </Panel>
      <ol className="archive__rows">
        {technologies.map((category) => (
          <li key={category.id} data-world-step className="archive__row">
            <Panel as="article" className="archive__card" aria-labelledby={`tech-${category.id}`} data-reveal>
              <header className="archive__head">
                <span className="archive__code mono" aria-hidden="true">
                  {category.code}
                </span>
                <h3 id={`tech-${category.id}`}>{category.title}</h3>
              </header>
              {techLevelOrder.map((level) => {
                const items = category.items.filter((t) => t.level === level);
                if (items.length === 0) return null;
                return (
                  <div key={level} className="archive__group" data-level={level}>
                    <p className="archive__level mono">{techLevels[level].label}</p>
                    <ul className="archive__items">
                      {items.map((t) => (
                        <li key={t.name}>
                          {t.name}
                          {t.note && <span className="archive__note"> — {t.note}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </Panel>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
