import type { ReactNode } from 'react';
import { SectionShell } from '../components/layout/SectionShell';
import { Panel } from '../components/ui/Panel';
import { SectionHeader } from '../components/ui/SectionHeader';
import { TechTags } from '../components/ui/TechTags';
import { sectionIndex } from '../content/navigation';
import type { FeaturedProject as Project } from '../content/types';

interface FeaturedProjectProps {
  project: Project;
  code: string;
  side: 'left' | 'right';
  accent: 'cyan' | 'magenta' | 'violet' | 'amber';
  /** Extra section-specific content rendered after the detail panel. */
  children?: ReactNode;
}

/**
 * Shared project-exploration pattern: context → scroll-driven sequence (one
 * [data-world-step] per 3D step) → challenge/approach/stack/focus → deeper notes.
 */
export function FeaturedProject({ project, code, side, accent, children }: FeaturedProjectProps) {
  const id = project.sectionId;
  const total = project.sequence.length;
  return (
    <SectionShell id={id} side={side} accent={accent} className="project">
      <SectionHeader id={id} index={sectionIndex[id]} code={code} title={project.title} lead={project.eyebrow} />

      <Panel className="project__context" accent={accent} data-reveal>
        {project.context.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
        <p className="project__role">
          <span className="mono">MY ROLE</span> {project.role}
        </p>
        {project.scale && (
          <div className="scale">
            <dl className="scale__figures">
              {project.scale.figures.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd className="mono">{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="scale__note">{project.scale.note}</p>
          </div>
        )}
      </Panel>

      <ol className="sequence" aria-label={`${project.title}: walkthrough`}>
        {project.sequence.map((step, k) => (
          <li key={step.title} className="sequence__step" data-world-step>
            <Panel className="step-card" accent={accent} data-reveal>
              <p className="step-card__index mono" aria-hidden="true">
                STEP {String(k + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </p>
              <h3 className="step-card__title">{step.title}</h3>
              <p>{step.body}</p>
            </Panel>
          </li>
        ))}
      </ol>

      <Panel as="dl" className="detail-panel" accent={accent} data-reveal>
        <div>
          <dt className="mono">The challenge</dt>
          <dd>{project.detail.challenge}</dd>
        </div>
        <div>
          <dt className="mono">The approach</dt>
          <dd>{project.detail.approach}</dd>
        </div>
        <div>
          <dt className="mono">The stack</dt>
          <dd>
            <TechTags items={project.detail.stack} label={`${project.title} stack`} />
          </dd>
        </div>
        <div>
          <dt className="mono">Engineering focus</dt>
          <dd>{project.detail.focus}</dd>
        </div>
      </Panel>

      <Panel as="details" className="notes" accent={accent} data-reveal>
        <summary>
          <span className="mono">Engineering notes</span> What I worked on
        </summary>
        <ul>
          {project.contributions.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Panel>

      {children}

      <p className="disclaimer mono" data-reveal>
        {project.disclaimer}
      </p>
    </SectionShell>
  );
}
