import type { Ref } from 'react';
import { experience, formatRange } from '../../content/experience';
import { coreStack, profile } from '../../content/profile';
import { TechTags } from '../ui/TechTags';
import { ContactActions } from './ContactActions';

const recent = [...experience].reverse().slice(0, 4);

/** The 30-second version of the portfolio, as a native modal dialog. */
export function RecruiterBrief({ ref }: { ref: Ref<HTMLDialogElement> }) {
  return (
    <dialog ref={ref} className="brief" aria-labelledby="brief-title">
      <div className="brief__inner">
        <header className="brief__header">
          <p className="mono brief__meta">PROFILE.SUMMARY // 30s</p>
          <h2 id="brief-title">{profile.name}</h2>
          <p className="brief__role">
            {profile.headline} · {profile.yearsExperience} years of experience · {profile.location}
          </p>
          <form method="dialog">
            <button className="brief__close" type="submit" aria-label="Close recruiter brief">
              ✕
            </button>
          </form>
        </header>

        <p>
          Full stack engineer across frontend, backend and mobile, with recent depth in multi-company SaaS, commission and
          financial workflows, enterprise integrations and AI-assisted engineering.
        </p>

        <h3 className="brief__subtitle mono">Core stack</h3>
        <TechTags items={coreStack} label="Core stack" />

        <h3 className="brief__subtitle mono">Recent roles</h3>
        <ul className="brief__roles">
          {recent.map((e) => (
            <li key={e.id}>
              <strong>{e.role}</strong>
              {e.company ? ` — ${e.company}` : ` — ${e.engagement}`}
              <span className="brief__dates mono">{formatRange(e)}</span>
            </li>
          ))}
        </ul>

        <h3 className="brief__subtitle mono">Languages</h3>
        <p>{profile.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}</p>

        <ContactActions compact />
      </div>
    </dialog>
  );
}
