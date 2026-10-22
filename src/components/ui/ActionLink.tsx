import type { AnchorHTMLAttributes, ReactNode } from 'react';

interface ActionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'primary' | 'ghost';
  external?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

export function ActionLink({ variant = 'ghost', external, icon, children, className, ...rest }: ActionLinkProps) {
  return (
    <a
      className={['action', `action--${variant}`, className].filter(Boolean).join(' ')}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {icon && (
        <span className="action__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
      {external && <span className="visually-hidden"> (opens in a new tab)</span>}
    </a>
  );
}
