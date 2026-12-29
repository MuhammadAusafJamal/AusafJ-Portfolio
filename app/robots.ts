/**
 * `robots.txt`.
 *
 * Search crawlers, including the AI ones, may read everything. OpenAI's and Anthropic's training
 * crawlers are turned away, and so is `Google-Extended`, Google's token for Gemini training
 * and grounding, which has no effect on Search. A crawler with a group of its own
 * ignores the `*` group, so neither block reaches anyone else. The style guide is not
 * disallowed: its pages carry `noindex`, and a crawler has to be able to fetch a
 * page to read that. The sitemap pointer is how a crawler finds the case studies.
 */
import type { MetadataRoute } from 'next';
import { getSite } from '@/lib/content';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSite();

  return {
    rules: [
      { userAgent: '*', allow: '/' },
      {
        userAgent: ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot'],
        allow: '/',
      },
      { userAgent: ['GPTBot', 'ClaudeBot', 'Google-Extended'], disallow: '/' },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
