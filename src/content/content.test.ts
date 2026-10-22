import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { experience } from './experience';
import { profile } from './profile';
import { featuredProjects } from './projects';
import { technologies } from './technologies';

const ym = (v: string) => (v === 'present' ? Infinity : Number(v.replace('-', '')));

describe('professional content', () => {
  it('has valid, chronological experience dates', () => {
    for (const e of experience) {
      expect(e.start).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      if (e.end !== 'present') expect(e.end).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      expect(ym(e.end)).toBeGreaterThanOrEqual(ym(e.start));
    }
  });

  it('keeps the experience claim consistent with the timeline (first role in 2018)', () => {
    expect(experience[0]!.start.startsWith('2018')).toBe(true);
    expect(profile.yearsExperience).toBe(8);
  });

  it('never lists a technology twice in one category, and AWS stays "learning"', () => {
    for (const c of technologies) {
      const names = c.items.map((t) => t.name);
      expect(new Set(names).size).toBe(names.length);
    }
    const aws = technologies.flatMap((c) => c.items).find((t) => t.name === 'AWS');
    expect(aws?.level).toBe('learning');
  });

  it('ships the real CV and uses public profile links only', () => {
    expect(existsSync(resolve(__dirname, '../../public', profile.links.cv.slice(1)))).toBe(true);
    expect(profile.links.linkedin).toBe('https://www.linkedin.com/in/jnichollsc/');
    expect(profile.links.github).toBe('https://github.com/juliannichollsc');
  });

  it('does not publish the phone number anywhere in the site content', () => {
    const src = ['profile.ts', 'experience.ts', 'projects.ts', 'aiEngineering.ts']
      .map((f) => readFileSync(resolve(__dirname, f), 'utf8'))
      .join('\n');
    expect(src).not.toMatch(/\+?57[\s-]?3\d{2}/);
  });

  it('lists HomePower as Full Stack Developer and Senior Backend before it', () => {
    const ids = experience.map((e) => e.id);
    expect(experience.find((e) => e.id === 'homepower')?.role).toBe('Full Stack Developer');
    expect(ids.indexOf('backend-freelance')).toBeLessThan(ids.indexOf('homepower'));
  });

  it('describes scale figures as architecture, not performance', () => {
    const saas = featuredProjects.find((p) => p.id === 'commission-tools');
    expect(saas?.scale?.note).toMatch(/not performance/i);
  });
});
