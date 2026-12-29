/**
 * `/llms.txt`: a plain-text map of the site for tools that read one. No major
 * answer engine has committed to using it, so it only restates what the pages
 * and the sitemap already say. Built from the same content, so it cannot drift.
 */
import { getProjects, getSite, getSocials } from '@/lib/content';
import { HOME_DESCRIPTION } from '@/lib/seo';

export const dynamic = 'force-static';

export async function GET() {
  const [site, socials, projects] = await Promise.all([getSite(), getSocials(), getProjects()]);
  const link = (label: string, path: string, note: string) =>
    `- [${label}](${site.url}${path}): ${note}`;

  const text = [
    `# ${site.name}`,
    '',
    `> ${HOME_DESCRIPTION} Works at Technyx Systems. ${site.availabilityLabel}.`,
    '',
    '## Pages',
    '',
    link('About', '/about', 'work history, skills, education, certifications and common questions'),
    link('Resume', '/resume', 'the resume as a page'),
    link('Resume PDF', site.resumePath, 'the same, to download'),
    link('Projects', '/projects', 'every case study'),
    link('Contact', '/contact', 'email and contact form'),
    '',
    '## Case studies',
    '',
    ...projects.map(({ data }) =>
      link(data.title, `/projects/${data.slug}`, `${data.summary} Role: ${data.role}.`)
    ),
    '',
    '## Profiles',
    '',
    ...socials.map((social) => `- [${social.platform}](${social.url})`),
    '',
  ].join('\n');

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
