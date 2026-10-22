import { Panel } from '../components/ui/Panel';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SectionShell } from '../components/layout/SectionShell';
import { domains, sectionIndex } from '../content/navigation';
import { profile } from '../content/profile';

/** Scene 02. Five landmark towers, one per engineering domain; each list item lights its tower. */
export function Identity() {
  return (
    <SectionShell id="identity" side="left">
      <SectionHeader id="identity" index={sectionIndex.identity} code="DIGITAL IDENTITY" title="Engineering across every layer" />
      <Panel className="identity__summary" data-reveal>
        {profile.summary.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
        <dl className="facts">
          <div>
            <dt className="mono">Based in</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt className="mono">Experience</dt>
            <dd>{profile.yearsExperience} years</dd>
          </div>
          <div>
            <dt className="mono">Languages</dt>
            <dd>Spanish (native) · English (B2)</dd>
          </div>
        </dl>
      </Panel>
      <h3 className="list-title mono" data-reveal>
        Domains I work across
      </h3>
      <ol className="domains">
        {domains.map((d) => (
          <li key={d.id} className="domain" data-world-step data-accent={d.accent}>
            <Panel className="domain__card" data-reveal>
              <h4 className="domain__title">{d.title}</h4>
              <p className="domain__stack mono">{d.stack}</p>
              <p className="domain__desc">{d.description}</p>
            </Panel>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
