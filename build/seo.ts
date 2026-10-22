import { experience, formatRange } from '../src/content/experience.ts';
import { coreStack, profile } from '../src/content/profile.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const SITE_TITLE = `${profile.name} — ${profile.headline}`;
export const SITE_DESCRIPTION = `${profile.name} is a ${profile.headline.toLowerCase()} based in ${profile.location} with ${profile.yearsExperience} years of experience across frontend, backend, mobile, enterprise integrations, SaaS platforms and AI-assisted engineering.`;

/** <head> tags. Canonical/og:url/og:image only when the production URL is known. */
export function renderHead(siteUrl: string | undefined): string {
  const url = siteUrl?.replace(/\/$/, '');
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    alternateName: profile.fullName,
    jobTitle: profile.headline,
    address: { '@type': 'PostalAddress', addressLocality: 'Medellín', addressCountry: 'CO' },
    sameAs: [profile.links.linkedin, profile.links.github],
    knowsLanguage: ['es', 'en'],
    ...(url ? { url } : {}),
  };
  return [
    `<title>${esc(SITE_TITLE)}</title>`,
    `<meta name="description" content="${esc(SITE_DESCRIPTION)}" />`,
    `<meta name="author" content="${esc(profile.name)}" />`,
    url && `<link rel="canonical" href="${url}/" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:title" content="${esc(SITE_TITLE)}" />`,
    `<meta property="og:description" content="${esc(SITE_DESCRIPTION)}" />`,
    `<meta property="profile:first_name" content="Julian" />`,
    `<meta property="profile:last_name" content="Nicholls" />`,
    url && `<meta property="og:url" content="${url}/" />`,
    url && `<meta property="og:image" content="${url}/og-image.png" />`,
    `<meta name="twitter:card" content="${url ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${esc(SITE_TITLE)}" />`,
    `<meta name="twitter:description" content="${esc(SITE_DESCRIPTION)}" />`,
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');
}

/** Plain-HTML profile for visitors without JavaScript and for crawlers. React replaces it on mount. */
export function renderStaticProfile(): string {
  const roles = [...experience]
    .reverse()
    .map(
      (e) =>
        `<li><strong>${esc(e.role)}</strong>${e.company ? ` — ${esc(e.company)}` : ` (${e.engagement})`}, ${esc(formatRange(e))}. ${esc(e.summary)}</li>`,
    )
    .join('');
  return `
      <article class="static-profile">
        <h1>${esc(profile.name)}</h1>
        <p><strong>${esc(profile.headline)}</strong> · ${esc(profile.disciplines.join(' / '))} · ${profile.yearsExperience} years · ${esc(profile.location)}</p>
        ${profile.summary.map((p) => `<p>${esc(p)}</p>`).join('')}
        <h2>Core stack</h2>
        <p>${esc(coreStack.join(', '))}</p>
        <h2>Experience</h2>
        <ul>${roles}</ul>
        <h2>Contact</h2>
        <ul>
          <li><a href="${profile.links.cv}">Download CV (PDF)</a></li>
          <li><a href="${profile.links.linkedin}">LinkedIn</a></li>
          <li><a href="${profile.links.github}">GitHub</a></li>
          <li><a href="mailto:${profile.links.email}">${esc(profile.links.email)}</a></li>
        </ul>
        <noscript><p>The interactive 3D experience needs JavaScript; all professional information is above.</p></noscript>
      </article>`;
}
