import { SectionShell } from '../components/layout/SectionShell';
import { Panel } from '../components/ui/Panel';
import { SectionHeader } from '../components/ui/SectionHeader';
import { TechTags } from '../components/ui/TechTags';
import { agents, aiHighlights, aiNote, aiPractices, aiTools, aiWorkflow } from '../content/aiEngineering';
import { sectionIndex } from '../content/navigation';
import { profile } from '../content/profile';

/** Scene 07. A requirement travels through an orchestrated agent workflow and ends with the engineer. */
export function AILaboratory() {
  const certifications = profile.certifications.filter((c) => c.issuer === 'Anthropic');
  return (
    <SectionShell id="ai" side="left" accent="violet" className="ai-lab">
      <SectionHeader
        id="ai"
        index={sectionIndex.ai}
        code="AI ENGINEERING LABORATORY"
        title="AI as an engineering tool, not a replacement for judgment"
        lead="My day-to-day setup is Claude Code with a main orchestrator and specialized agents, backed by project rules, custom skills and hooks. I stay responsible for architecture, requirements, quality and the final decision."
      />

      <Panel className="agents" accent="violet" data-reveal>
        <h3 className="list-title mono">Specialized agents</h3>
        <dl className="agents__list">
          {agents.map((a) => (
            <div key={a.id}>
              <dt className="mono">{a.label}</dt>
              <dd>{a.responsibility}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <ol className="sequence" aria-label="AI-assisted workflow: walkthrough">
        {aiWorkflow.map((step, k) => (
          <li key={step.title} className="sequence__step" data-world-step>
            <Panel className="step-card" accent={k === aiWorkflow.length - 1 ? 'amber' : 'violet'} data-reveal>
              <p className="step-card__index mono" aria-hidden="true">
                STEP {String(k + 1).padStart(2, '0')} / {String(aiWorkflow.length).padStart(2, '0')}
              </p>
              <h3 className="step-card__title">{step.title}</h3>
              <p>{step.body}</p>
            </Panel>
          </li>
        ))}
      </ol>

      <div className="ai-lab__grid">
        <Panel accent="violet" data-reveal>
          <h3 className="list-title mono">Practices</h3>
          <ul className="bullets">
            {aiPractices.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <h3 className="list-title mono">Tools</h3>
          <TechTags items={aiTools} label="AI-assisted engineering tools" />
        </Panel>
        {aiHighlights.map((h) => (
          <Panel key={h.title} accent="violet" data-reveal>
            <h3 className="list-title mono">{h.title}</h3>
            <p>{h.body}</p>
          </Panel>
        ))}
        <Panel accent="violet" data-reveal>
          <h3 className="list-title mono">Courses · Anthropic</h3>
          <ul className="bullets">
            {certifications.map((c) => (
              <li key={c.name}>
                {c.name}
                {c.status === 'in-progress' && <span className="archive__note"> — in progress</span>}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <p className="disclaimer mono" data-reveal>
        {aiNote}
      </p>
    </SectionShell>
  );
}
