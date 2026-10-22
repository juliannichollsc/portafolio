import { sections } from '../../content/navigation';
import { useActiveSection } from '../../hooks/useActiveSection';

/** Desktop index of every scene in the journey, with the current one marked. */
export function SectionRail() {
  const active = useActiveSection();
  return (
    <nav className="section-rail" aria-label="Scene index">
      <ol>
        {sections.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={active === i ? 'location' : undefined}>
              <span className="section-rail__index mono">{String(i + 1).padStart(2, '0')}</span>
              <span className="section-rail__label">{s.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
