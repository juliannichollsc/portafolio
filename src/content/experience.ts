import type { ExperienceEntry, YearMonth } from './types.ts';

/**
 * Chronological (oldest → newest), matching the direction the visitor travels
 * along the career highway. Source: the 2026 English CVs.
 * Exception requested by Julian: Senior Backend Developer is listed before HomePower.
 *
 * UNRESOLVED SOURCE CONFLICTS (see README):
 * - HomePower start: the portfolio brief says Jul 2024; every CV says Jul 2025
 *   (consistent with Smart Solutions ending Jun 2025). CV value used.
 * - AI Engineer (Freelance) start: Aug 2025 in the Sep-01 CV, Aug 2026 in the
 *   Sep-22 and Oct-07 CVs. Latest CVs used.
 */
export const experience: ExperienceEntry[] = [
  {
    id: 'proyecto-26',
    role: 'Junior Mobile Developer',
    company: 'Proyecto 26',
    engagement: 'Freelance',
    workMode: 'Remote',
    start: '2018-01',
    end: '2018-12',
    gateLabel: 'P26',
    summary: 'Where it started: cross-platform mobile apps delivered end to end for client projects.',
    highlights: [
      'Built cross-platform mobile applications with React, React Native, Expo, Angular and Ionic.',
      'Implemented geolocation, payment integrations, API connectivity and responsive interfaces.',
    ],
    technologies: ['React Native', 'Expo', 'Angular', 'Ionic', 'Geolocation'],
  },
  {
    id: 'pacifica-diseno',
    role: 'Front-End Developer',
    company: 'Pacífica Diseño',
    engagement: 'Employee',
    workMode: 'Hybrid',
    start: '2020-01',
    end: '2020-07',
    gateLabel: 'PAC',
    summary: 'Business applications on the Microsoft stack.',
    highlights: [
      'Created and maintained business solutions in C# with ASP.NET MVC, JavaScript and SQL Server.',
      'Implemented MVC features, database integrations and internal process-automation tools.',
    ],
    technologies: ['C#', 'ASP.NET MVC', 'JavaScript', 'SQL Server', 'NuGet'],
  },
  {
    id: 'talent-co',
    role: 'Software Developer',
    company: 'Talent.co',
    engagement: 'Employee',
    workMode: 'Remote',
    start: '2020-12',
    end: '2023-01',
    gateLabel: 'TCO',
    summary: 'Production data pipelines and the reliability work that keeps them running.',
    highlights: [
      'Developed and maintained large-scale web scraping and data extraction platforms for public web data.',
      'Improved scraper reliability, monitoring and performance across multiple production pipelines.',
      'Modernized legacy applications, mentored junior developers and acted as team lead backup.',
    ],
    technologies: ['JavaScript', 'Production pipelines', 'Monitoring'],
  },
  {
    id: 'linkcarga',
    role: 'Web & Mobile Developer',
    company: 'Linkcarga',
    engagement: 'Freelance',
    workMode: 'Remote',
    start: '2023-08',
    end: '2023-12',
    gateLabel: 'LKC',
    summary: 'Migrating a production logistics platform without stopping operations.',
    highlights: [
      'Led the migration of a production logistics platform from Angular to React and Ionic.',
      'Implemented authentication, geolocation tracking, state management and mobile-first operational workflows.',
      'Coordinated testing, release and deployment for App Store and Google Play.',
    ],
    technologies: ['React', 'Ionic', 'Angular', 'TypeScript', 'Geolocation'],
  },
  {
    id: 'smart-solutions',
    role: 'Full Stack Developer',
    company: 'Smart Solutions',
    engagement: 'Employee',
    workMode: 'Hybrid',
    start: '2023-12',
    end: '2025-06',
    gateLabel: 'SMS',
    summary: 'Web and mobile products across logistics, e-commerce and business management.',
    highlights: [
      'Designed software architectures and translated business requirements into technical solutions.',
      'Developed backend APIs, payment integrations, real-time tracking systems and workflow automation.',
      'Worked across the full delivery lifecycle, from requirements to deployment and production support.',
    ],
    technologies: ['React', 'React Native', 'Expo', 'Angular', 'PHP', 'Laravel', 'Swift', 'Kotlin'],
  },
  {
    id: 'backend-freelance',
    role: 'Senior Backend Developer',
    engagement: 'Freelance',
    workMode: 'Remote',
    start: '2025-09',
    end: '2026-01',
    gateLabel: 'IAM',
    summary: 'Identity and access management for a multi-tenant platform.',
    highlights: [
      'Developed backend services for multi-tenant user, organization, role and permission management.',
      'Implemented authentication, RBAC/ABAC authorization, SSO integrations and secure API workflows.',
    ],
    technologies: ['Node.js', 'NestJS', 'Express', 'PostgreSQL', 'MongoDB', 'Keycloak', 'Docker'],
  },
  {
    id: 'homepower',
    role: 'Full Stack Developer',
    company: 'HomePower',
    engagement: 'Employee',
    workMode: 'Hybrid',
    start: '2025-07',
    end: 'present',
    gateLabel: 'HMP',
    summary: 'Frontend and backend ownership for a solar-industry commission-management ecosystem.',
    highlights: [
      'Owned frontend and backend development for the commission-management ecosystem, including the choice of frontend architecture and framework.',
      'Built commission, consultant-hierarchy, payout, chargeback, invoicing, audit and financial-reporting workflows.',
      'Designed NestJS endpoints on PostgreSQL, protected by a guard-based security layer.',
      'Developed React Native features with WebSockets and native Kotlin/Swift functionality; built custom Odoo CRM modules.',
    ],
    technologies: ['React', 'React Native', 'TypeScript', 'NestJS', 'PostgreSQL', 'TypeORM', 'Odoo', 'Kotlin', 'Swift'],
  },
  {
    id: 'mobile-freelance',
    role: 'Mobile Developer',
    engagement: 'Freelance',
    workMode: 'Remote',
    start: '2025-09',
    end: '2026-01',
    gateLabel: 'MOB',
    summary: 'Production user stories for a cross-platform React Native app.',
    highlights: [
      'Built production-ready user stories with React Native and Expo: navigation flows, reusable components and API integrations.',
      'Supported quality through monitoring, analytics, testing and native iOS/Android integrations.',
    ],
    technologies: ['React Native', 'Expo', 'TypeScript', 'MongoDB', 'React Query', 'Zustand', 'Sentry'],
  },
  {
    id: 'ai-engineer',
    role: 'AI Engineer',
    engagement: 'Freelance',
    workMode: 'Remote',
    start: '2026-08',
    end: 'present',
    gateLabel: 'AIE',
    summary: 'Evaluating AI coding agents on production-like codebases.',
    highlights: [
      'Design realistic software-engineering tasks to evaluate AI coding agents in complex codebases.',
      'Build automated graders, behavioral tests and scoring rubrics for correctness, security, privacy and regressions.',
      'Analyze agent failure patterns and validate task difficulty and reproducibility.',
    ],
    technologies: ['AI evaluation', 'Behavioral testing', 'Docker', 'CI', 'Claude Code', 'Codex'],
  },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatYearMonth(value: YearMonth | 'present'): string {
  if (value === 'present') return 'Present';
  const [year, month] = value.split('-');
  return `${MONTHS[Number(month) - 1] ?? ''} ${year}`;
}

export function formatRange(entry: Pick<ExperienceEntry, 'start' | 'end'>): string {
  return `${formatYearMonth(entry.start)} — ${formatYearMonth(entry.end)}`;
}

/** Machine-readable value for <time dateTime>. */
export function isoYearMonth(value: YearMonth | 'present'): string | undefined {
  return value === 'present' ? undefined : value;
}
