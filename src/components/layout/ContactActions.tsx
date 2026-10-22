import { profile } from '../../content/profile';
import { ActionLink } from '../ui/ActionLink';
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from '../ui/Icons';

/** CV, LinkedIn, GitHub and email — one source for every place they appear. */
export function ContactActions({ compact = false }: { compact?: boolean }) {
  const { links } = profile;
  return (
    <ul className={['contact-actions', compact && 'contact-actions--compact'].filter(Boolean).join(' ')}>
      <li>
        <ActionLink variant="primary" href={links.cv} download icon={<DownloadIcon />}>
          Download CV <span className="action__meta">PDF</span>
        </ActionLink>
      </li>
      <li>
        <ActionLink href={links.linkedin} external icon={<LinkedInIcon />}>
          LinkedIn
        </ActionLink>
      </li>
      <li>
        <ActionLink href={links.github} external icon={<GitHubIcon />}>
          GitHub
        </ActionLink>
      </li>
      <li>
        <ActionLink href={`mailto:${links.email}`} icon={<MailIcon />}>
          {compact ? 'Email' : links.email}
        </ActionLink>
      </li>
    </ul>
  );
}
