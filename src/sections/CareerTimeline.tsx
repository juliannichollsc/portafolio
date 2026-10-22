import { SectionShell } from '../components/layout/SectionShell';
import { Panel } from '../components/ui/Panel';
import { SectionHeader } from '../components/ui/SectionHeader';
import { TechTags } from '../components/ui/TechTags';
import { experience, formatYearMonth, isoYearMonth } from '../content/experience';
import { sectionIndex } from '../content/navigation';

/** Scene 03. Each role is a gate on the highway, oldest first. */
export function CareerTimeline() {
  return (
    <SectionShell id="career" side="left">
      <SectionHeader
        id="career"
        index={sectionIndex.career}
        code="CAREER LOG"
        title="Eight years on the road"
        lead="From cross-platform mobile apps in 2018 to commission engines and AI agent evaluation today. Each gate is a real role."
      />
      <ol className="timeline">
        {experience.map((e) => (
          <li key={e.id} className="timeline__item" data-world-step>
            <Panel as="article" className="milestone" aria-labelledby={`role-${e.id}`} data-reveal>
              <p className="milestone__dates mono">
                <time dateTime={isoYearMonth(e.start)}>{formatYearMonth(e.start)}</time>
                {' — '}
                {e.end === 'present' ? <span>Present</span> : <time dateTime={isoYearMonth(e.end)}>{formatYearMonth(e.end)}</time>}
              </p>
              <h3 id={`role-${e.id}`} className="milestone__role">
                {e.role}
                {e.company && <span className="milestone__company"> · {e.company}</span>}
              </h3>
              <p className="milestone__mode mono">
                {e.engagement} · {e.workMode}
              </p>
              <p className="milestone__summary">{e.summary}</p>
              <ul className="milestone__highlights">
                {e.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <TechTags items={e.technologies} label={`Technologies used as ${e.role}`} />
            </Panel>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
