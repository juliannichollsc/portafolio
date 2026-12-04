import type { Profile } from './types.ts';

/**
 * Source: Julian-Nicholls-CV-2026 (English, Sep 2026) + portfolio brief.
 * Keep this file free of browser-only APIs: vite.config.ts imports it to
 * pre-render the static (no-JS / SEO) profile into index.html.
 */
export const profile: Profile = {
  name: 'Julian Nicholls',
  fullName: 'Julián Nicholls Cardona',
  headline: 'Senior Full Stack Developer',
  disciplines: ['Frontend', 'Backend', 'Mobile', 'AI-Assisted Engineering'],
  yearsExperience: 8,
  location: 'Medellín, Colombia',
  coordinates: '06.2442°N  75.5812°W',
  languages: [
    { name: 'Spanish', level: 'Native' },
    { name: 'English', level: 'B2 — professional working proficiency' },
  ],
  summary: [
    'I’m a software engineer with eight years of professional experience building web applications, mobile apps, backend services and SaaS platforms — and connecting them to the business systems they depend on.',
    'Most of my recent work sits where frontend architecture meets complex business rules: commission engines, financial records, organizational hierarchies and audit trails. I move between a React interface, a NestJS service, a PostgreSQL schema and a native Kotlin or Swift module when a feature needs it.',
    'I use AI-assisted engineering every day through structured multi-agent workflows, while keeping ownership of architecture, requirements, verification and final decisions.',
  ],
  links: {
    linkedin: 'https://www.linkedin.com/in/jnichollsc/',
    github: 'https://github.com/juliannichollsc',
    email: 'juliannichollsc@gmail.com',
    cv: '/cv/Julian-Nicholls-CV-2026.pdf',
  },
  portraits: {
    anime: '/03_jacket_red.png',
    cyberpunk: '/02_shirt_purple.png',
  },
  education: [{ institution: 'SENA', title: 'Software Programming Technician' }],
  certifications: [
    { name: 'Claude 101', issuer: 'Anthropic' },
    { name: 'Claude Code 101', issuer: 'Anthropic' },
    { name: 'Claude Platform 101', issuer: 'Anthropic' },
    { name: 'Introduction to Claude Cowork', issuer: 'Anthropic' },
    { name: 'Claude Code in Action', issuer: 'Anthropic' },
    { name: 'Introduction to Agent Skills', issuer: 'Anthropic' },
    { name: 'AI Fluency: Framework & Foundations', issuer: 'Anthropic', status: 'in-progress' },
    { name: 'AWS Cloud Foundations', issuer: 'AWS', status: 'in-progress' },
  ],
};

/** Technologies surfaced in the hero and recruiter brief — the short list. */
export const coreStack = [
  'React',
  'TypeScript',
  'React Native',
  'Angular',
  'Node.js',
  'NestJS',
  'PostgreSQL',
  'Kotlin',
  'Swift',
  'PHP / Laravel',
  'C# / .NET',
  'Claude Code',
];
