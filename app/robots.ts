/**
 * `robots.txt`.
 *
 * Search crawlers, including the AI ones, may read everything. The two crawlers that
 * collect model-training data are turned away. A crawler with a group of its own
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
      { userAgent: ['GPTBot', 'ClaudeBot'], disallow: '/' },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
