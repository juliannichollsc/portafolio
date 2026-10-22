import type { SequenceStep } from './types';

export interface AgentRole {
  id: string;
  label: string;
  responsibility: string;
}

export const agents: AgentRole[] = [
  { id: 'impl', label: 'IMPLEMENT', responsibility: 'Technical implementation within project conventions' },
  { id: 'review', label: 'REVIEW', responsibility: 'Code review, security and convention checks' },
  { id: 'test', label: 'JEST', responsibility: 'Unit and integration test design' },
  { id: 'ui', label: 'UI', responsibility: 'UI development and design-to-code' },
  { id: 'docs', label: 'DOCS', responsibility: 'Answers grounded in project documentation' },
  { id: 'web', label: 'RESEARCH', responsibility: 'Web research for APIs and libraries' },
];

export const aiWorkflow: SequenceStep[] = [
  { title: 'A requirement arrives', body: 'A task enters with its context: the ticket, the codebase and the project rules.' },
  { title: 'The orchestrator decomposes it', body: 'A main orchestrator agent reads the request and splits it into scoped pieces of work.' },
  { title: 'Specialists receive responsibilities', body: 'Each piece goes to an agent with a narrow role, its own instructions and its own memory.' },
  { title: 'Work happens in parallel', body: 'Implementation, UI work, tests and research progress independently, guided by custom skills and hooks.' },
  { title: 'Results converge', body: 'Outputs return to the orchestrator and are assembled into one coherent change.' },
  { title: 'Verification', body: 'Review agents, automated tests and type checks look for what the implementation missed.' },
  { title: 'The engineer decides', body: 'I review the result, own the architecture and make the final call. AI accelerates the work; it does not replace judgment.' },
];

export const aiPractices = [
  'Reusable project instructions and rules that encode architecture constraints',
  'Custom skills and hooks for repeatable engineering tasks',
  'Structured prompts and spec-driven development',
  'AI-assisted implementation, code review, testing and documentation',
  'Human verification before anything is merged',
];

export const aiTools = ['Claude Code', 'Codex', 'Cursor', 'GitHub Copilot', 'Pencil.dev (design-to-code)'];

export const aiHighlights = [
  {
    title: 'Agent evaluation',
    body: 'As a freelance AI Engineer I design realistic software-engineering tasks to evaluate AI coding agents, with automated graders, behavioral tests and failure analysis.',
  },
  {
    title: 'Knowledge sharing',
    body: 'I ran a company workshop on Claude, LLM agents, prompting, skills and multi-agent workflows.',
  },
];

export const aiNote =
  'Practical engineering, not model research: I don’t train foundation models. The scene shows a typical flow; not every task follows it.';
