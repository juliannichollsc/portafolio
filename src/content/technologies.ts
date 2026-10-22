import type { TechCategory, TechLevel } from './types';

export const techLevels: Record<TechLevel, { label: string; description: string }> = {
  core: { label: 'Regularly used', description: 'Part of my current day-to-day work' },
  professional: { label: 'Professional experience', description: 'Used in production work, not necessarily current' },
  additional: { label: 'Additional experience', description: 'Used in narrower contexts' },
  learning: { label: 'Currently learning', description: 'In progress, not production expertise' },
};

/**
 * Levels reflect verified evidence from the CVs and the brief. No numeric
 * proficiency ratings and no per-technology years on purpose.
 */
export const technologies: TechCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    code: 'FE',
    items: [
      { name: 'React', level: 'core' },
      { name: 'TypeScript', level: 'core' },
      { name: 'JavaScript', level: 'core' },
      { name: 'Vite', level: 'core' },
      { name: 'HTML', level: 'core' },
      { name: 'CSS', level: 'core' },
      { name: 'TanStack Query', level: 'core' },
      { name: 'Zustand', level: 'core' },
      { name: 'Angular', level: 'professional' },
      { name: 'Ionic', level: 'professional' },
      { name: 'RxJS', level: 'professional' },
      { name: 'NgRx', level: 'professional' },
      { name: 'Redux', level: 'professional' },
      { name: 'Next.js', level: 'additional' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    code: 'BE',
    items: [
      { name: 'Node.js', level: 'core' },
      { name: 'NestJS', level: 'core' },
      { name: 'TypeORM', level: 'core' },
      { name: 'REST APIs', level: 'core' },
      { name: 'Swagger / OpenAPI', level: 'core' },
      { name: 'Express', level: 'professional' },
      { name: 'WebSockets', level: 'professional' },
      { name: 'Webhooks', level: 'professional' },
      { name: 'PHP', level: 'professional' },
      { name: 'Laravel', level: 'professional' },
      { name: 'C#', level: 'professional', note: 'ASP.NET MVC, earlier role' },
      { name: '.NET', level: 'professional', note: 'ASP.NET MVC, NuGet' },
      { name: 'Keycloak / SSO', level: 'professional' },
      { name: 'Python', level: 'additional', note: 'Odoo module development' },
      { name: 'tRPC', level: 'additional' },
    ],
  },
  {
    id: 'mobile',
    title: 'Mobile',
    code: 'MB',
    items: [
      { name: 'React Native', level: 'core' },
      { name: 'Expo', level: 'core' },
      { name: 'Kotlin', level: 'professional', note: 'Native modules' },
      { name: 'Swift', level: 'professional', note: 'Native modules' },
      { name: 'Android', level: 'professional' },
      { name: 'iOS', level: 'professional' },
      { name: 'Ionic', level: 'professional' },
      { name: 'SQLite', level: 'professional' },
      { name: 'Native device APIs', level: 'professional', note: 'Camera, files, GPS, battery' },
      { name: 'App Store / Google Play delivery', level: 'professional', note: 'APK, TestFlight' },
    ],
  },
  {
    id: 'data',
    title: 'Databases & data',
    code: 'DB',
    items: [
      { name: 'PostgreSQL', level: 'core' },
      { name: 'MongoDB', level: 'professional' },
      { name: 'MySQL', level: 'professional' },
      { name: 'SQL Server', level: 'professional' },
      { name: 'SQLite', level: 'professional' },
    ],
  },
  {
    id: 'infra',
    title: 'Infrastructure & testing',
    code: 'OPS',
    items: [
      { name: 'Git', level: 'core' },
      { name: 'Docker', level: 'core' },
      { name: 'Jest', level: 'core' },
      { name: 'CI/CD workflows', level: 'professional' },
      { name: 'GitHub Actions', level: 'professional' },
      { name: 'Production deployment workflows', level: 'professional' },
      { name: 'Sentry', level: 'professional' },
      { name: 'AWS', level: 'learning', note: 'Cloud Foundations in progress' },
    ],
  },
  {
    id: 'architecture',
    title: 'Architecture',
    code: 'ARC',
    items: [
      { name: 'Modular monoliths', level: 'core' },
      { name: 'Multi-tenant / multi-company systems', level: 'core' },
      { name: 'Domain-oriented modular design', level: 'core' },
      { name: 'API architecture', level: 'core' },
      { name: 'Business workflow modeling', level: 'core' },
      { name: 'SOLID', level: 'professional' },
      { name: 'Domain-Driven Design', level: 'professional' },
      { name: 'Spec-Driven Development', level: 'professional' },
    ],
  },
  {
    id: 'ai',
    title: 'AI-assisted engineering',
    code: 'AI',
    items: [
      { name: 'Claude Code', level: 'core' },
      { name: 'Multi-agent workflows', level: 'core' },
      { name: 'Custom skills & hooks', level: 'core' },
      { name: 'AI agent evaluation', level: 'core', note: 'Graders, behavioral tests' },
      { name: 'Codex', level: 'professional' },
      { name: 'Cursor', level: 'professional' },
      { name: 'GitHub Copilot', level: 'professional' },
      { name: 'Pencil.dev', level: 'professional', note: 'Design-to-code' },
    ],
  },
];

export const techLevelOrder: TechLevel[] = ['core', 'professional', 'additional', 'learning'];
