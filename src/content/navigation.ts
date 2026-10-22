import type { SectionId } from './types';

export interface SectionMeta {
  id: SectionId;
  /** Label shown in the section index rail. */
  title: string;
  /** Present when the section is in the primary navigation. */
  navLabel?: string;
}

/** Narrative order. The index of each entry is its world-timeline time. */
export const sections: SectionMeta[] = [
  { id: 'boot', title: 'Boot sequence', navLabel: 'Home' },
  { id: 'identity', title: 'Digital identity', navLabel: 'About' },
  { id: 'career', title: 'Career log', navLabel: 'Experience' },
  { id: 'saas', title: 'SaaS engineering', navLabel: 'Projects' },
  { id: 'mobile', title: 'Mobile engineering' },
  { id: 'integrations', title: 'Integrations' },
  { id: 'ai', title: 'AI laboratory', navLabel: 'AI Engineering' },
  { id: 'archive', title: 'Technology archive', navLabel: 'Technologies' },
  { id: 'contact', title: 'Final transmission', navLabel: 'Contact' },
];

export const sectionIndex = Object.fromEntries(sections.map((s, i) => [s.id, i])) as Record<SectionId, number>;

export interface DomainLandmark {
  id: string;
  title: string;
  stack: string;
  description: string;
  /** Semantic accent: see styles/tokens.css. */
  accent: 'cyan' | 'magenta' | 'violet' | 'amber' | 'white';
}

/** The five towers of the identity district. */
export const domains: DomainLandmark[] = [
  {
    id: 'frontend',
    title: 'Frontend systems',
    stack: 'React · TypeScript · Angular',
    description: 'Modular, strictly typed, data-heavy interfaces.',
    accent: 'cyan',
  },
  {
    id: 'backend',
    title: 'Backend services',
    stack: 'NestJS · Node.js · PostgreSQL · Laravel · C#',
    description: 'APIs designed around domain workflows.',
    accent: 'white',
  },
  {
    id: 'mobile',
    title: 'Mobile applications',
    stack: 'React Native · Ionic · Kotlin · Swift',
    description: 'Native capabilities, offline and location-aware flows.',
    accent: 'magenta',
  },
  {
    id: 'integrations',
    title: 'Enterprise integrations',
    stack: 'REST · Webhooks · Odoo · Billing interfaces',
    description: 'Systems that have to agree with each other.',
    accent: 'amber',
  },
  {
    id: 'ai',
    title: 'AI-assisted engineering',
    stack: 'Claude Code · Multi-agent workflows',
    description: 'Structured tooling with human verification.',
    accent: 'violet',
  },
];
