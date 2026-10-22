import type { ReactNode } from 'react';

interface SectionHeaderProps {
  id: string;
  index: number;
  code: string;
  title: ReactNode;
  lead?: ReactNode;
}

/** "04 // SAAS ENGINEERING" metadata line + heading. The heading id labels the section. */
export function SectionHeader({ id, index, code, title, lead }: SectionHeaderProps) {
  return (
    <header className="section-header" data-reveal>
      <p className="section-header__meta mono">
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')} //</span> {code}
      </p>
      <h2 id={`${id}-title`} className="section-header__title">
        {title}
      </h2>
      {lead && <p className="section-header__lead">{lead}</p>}
    </header>
  );
}
