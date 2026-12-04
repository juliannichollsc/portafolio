/** `YYYY-MM` */
export type YearMonth = `${number}-${number}`;

export type SectionId =
  | 'boot'
  | 'identity'
  | 'career'
  | 'saas'
  | 'mobile'
  | 'integrations'
  | 'ai'
  | 'archive'
  | 'contact';

export interface ProfileLinks {
  linkedin: string;
  github: string;
  email: string;
  /** Public path to the real CV PDF served from /public. */
  cv: string;
}

export interface Profile {
  name: string;
  fullName: string;
  headline: string;
  disciplines: string[];
  yearsExperience: number;
  location: string;
  coordinates: string;
  languages: { name: string; level: string }[];
  summary: string[];
  links: ProfileLinks;
  /** Public paths to the cut-out (transparent PNG) portraits, one per visual universe. */
  portraits: { anime: string; cyberpunk: string };
  education: { institution: string; title: string }[];
  certifications: { name: string; issuer: string; status?: 'in-progress' }[];
}

export interface ExperienceEntry {
  id: string;
  role: string;
  /** Omitted when the CV does not name the client. */
  company?: string;
  engagement: 'Employee' | 'Freelance';
  workMode: 'Hybrid' | 'Remote';
  start: YearMonth;
  end: YearMonth | 'present';
  summary: string;
  highlights: string[];
  technologies: string[];
  /** Short label rendered on the 3D gate. */
  gateLabel: string;
}

export interface SequenceStep {
  title: string;
  body: string;
}

export interface DetailPanel {
  challenge: string;
  approach: string;
  stack: string[];
  focus: string;
}

export interface ScaleFigure {
  value: string;
  label: string;
}

export interface FeaturedProject {
  id: string;
  sectionId: SectionId;
  eyebrow: string;
  title: string;
  context: string[];
  role: string;
  sequence: SequenceStep[];
  detail: DetailPanel;
  contributions: string[];
  scale?: { figures: ScaleFigure[]; note: string };
  disclaimer: string;
}

export type TechLevel = 'core' | 'professional' | 'additional' | 'learning';

export interface TechItem {
  name: string;
  level: TechLevel;
  note?: string;
}

export interface TechCategory {
  id: string;
  title: string;
  code: string;
  items: TechItem[];
}
