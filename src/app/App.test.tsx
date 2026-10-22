import { render, screen, within } from '@testing-library/react';
import { experience } from '../content/experience';
import { sections } from '../content/navigation';
import { App } from './App';

describe('<App />', () => {
  it('renders every narrative section as accessible HTML, without WebGL', () => {
    const { container } = render(<App />);
    for (const s of sections) {
      const el = container.querySelector(`#${s.id}`);
      expect(el, s.id).not.toBeNull();
      expect(el!.getAttribute('aria-labelledby')).toBe(`${s.id}-title`);
    }
    expect(screen.getByRole('heading', { level: 1, name: /julian nicholls/i })).toBeInTheDocument();
    // jsdom has no WebGL: the static backdrop is used and no canvas is mounted.
    expect(container.querySelector('.world-layer')?.getAttribute('data-scene')).toBe('unsupported');
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('exposes one world step per timeline step', () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll('#career [data-world-step]')).toHaveLength(experience.length);
    expect(container.querySelectorAll('#saas [data-world-step]')).toHaveLength(7);
  });

  it('offers primary navigation, the CV and contact links', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    for (const label of ['Home', 'About', 'Experience', 'Projects', 'AI Engineering', 'Technologies', 'Contact']) {
      expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('href', expect.stringMatching(/^#/));
    }
    const cvLinks = screen.getAllByRole('link', { name: /download cv/i });
    expect(cvLinks.length).toBeGreaterThan(0);
    cvLinks.forEach((a) => expect(a).toHaveAttribute('href', '/cv/Julian-Nicholls-CV-2026.pdf'));
    expect(screen.getAllByRole('link', { name: /linkedin/i })[0]).toHaveAttribute('target', '_blank');
    expect(screen.getAllByRole('link', { name: /juliannichollsc@gmail.com|email/i })[0]).toHaveAttribute(
      'href',
      'mailto:juliannichollsc@gmail.com',
    );
  });
});
