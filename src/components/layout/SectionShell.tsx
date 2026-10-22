import type { ReactNode } from 'react';
import type { SectionId } from '../../content/types';

interface SectionShellProps {
  id: SectionId;
  /** Which side the text column sits on; the 3D focal point takes the other side. */
  side?: 'left' | 'right' | 'center';
  accent?: 'cyan' | 'magenta' | 'violet' | 'amber';
  className?: string;
  children: ReactNode;
}

export function SectionShell({ id, side = 'left', accent = 'cyan', className, children }: SectionShellProps) {
  return (
    <section
      id={id}
      className={['section', `section--${side}`, className].filter(Boolean).join(' ')}
      data-accent={accent}
      aria-labelledby={`${id}-title`}
    >
      <div className="section__inner">{children}</div>
    </section>
  );
}
