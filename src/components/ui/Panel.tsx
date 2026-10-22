import type { ElementType, HTMLAttributes, ReactNode } from 'react';

type Accent = 'cyan' | 'magenta' | 'violet' | 'amber';

interface PanelProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  accent?: Accent;
  children: ReactNode;
}

/** Holographic panel: translucent surface, cut corner, bracket accents. */
export function Panel({ as: Tag = 'div', accent, className, children, ...rest }: PanelProps) {
  return (
    <Tag className={['panel', className].filter(Boolean).join(' ')} data-accent={accent} {...rest}>
      {children}
    </Tag>
  );
}
