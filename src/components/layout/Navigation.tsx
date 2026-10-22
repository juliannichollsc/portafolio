import { useEffect, useId, useState, type Ref } from 'react';
import { profile } from '../../content/profile';
import { sections } from '../../content/navigation';
import { useActiveSection } from '../../hooks/useActiveSection';
import type { Universe } from '../../universe/universe';
import { UniverseSwitch } from './UniverseSwitch';

interface NavigationProps {
  onOpenBrief: () => void;
  progressRef: Ref<HTMLDivElement>;
  universe: Universe;
  onReroll: () => void;
}

const primary = sections.filter((s) => s.navLabel);

/** Which primary nav item represents the active section (mobile/integrations belong to "Projects"). */
function primaryFor(activeIndex: number): string | undefined {
  let current: string | undefined;
  sections.forEach((s, i) => {
    if (i <= activeIndex && s.navLabel) current = s.id;
  });
  return current;
}

export function Navigation({ onOpenBrief, progressRef, universe, onReroll }: NavigationProps) {
  const active = useActiveSection();
  const current = primaryFor(active);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-nav" data-open={open || undefined}>
      <div className="site-nav__bar">
        <a className="brand" href="#boot" aria-label={`${profile.name} — back to the start`}>
          <span className="brand__mark mono" aria-hidden="true">
            JN<span>//</span>
          </span>
          <span className="brand__name">{profile.name}</span>
        </a>
        <UniverseSwitch universe={universe} onReroll={onReroll} />

        <nav className="site-nav__links" aria-label="Primary">
          <ul id={menuId}>
            {primary.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={current === s.id ? 'location' : undefined} onClick={() => setOpen(false)}>
                  {s.navLabel}
                </a>
              </li>
            ))}
            <li className="site-nav__mobile-only">
              <a href={profile.links.cv} download>
                Download CV
              </a>
            </li>
            <li className="site-nav__mobile-only">
              <button
                type="button"
                className="site-nav__menu-button"
                onClick={() => {
                  setOpen(false);
                  onOpenBrief();
                }}
              >
                Recruiter brief
              </button>
            </li>
          </ul>
        </nav>

        <div className="site-nav__actions">
          <button
            type="button"
            className="nav-button"
            onClick={() => {
              setOpen(false);
              onOpenBrief();
            }}
          >
            <span className="nav-button__long">Recruiter brief</span>
            <span className="nav-button__short">Brief</span>
          </button>
          <a className="nav-button nav-button--accent" href={profile.links.cv} download>
            CV
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
            <span className="nav-toggle__bars" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="scroll-progress" aria-hidden="true">
        <div ref={progressRef} className="scroll-progress__bar" />
      </div>
    </header>
  );
}
