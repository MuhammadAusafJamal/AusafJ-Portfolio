/**
 * Page metadata shared across routes.
 *
 * Next replaces a parent's `openGraph` object rather than merging into it, so a
 * page that set only a title and url lost `og:site_name` and `og:type`. Every
 * route builds its metadata here instead. Twitter tags are left to Next, which
 * copies them from `openGraph` when a page declares none of its own.
 *
 * The replaced object also loses the inherited share image, so the site card is
 * named here. A route with its own `opengraph-image.tsx` passes `ownCard`, since
 * an image named in the config would win over that file.
 */
import type { Metadata } from 'next';

export const SITE_NAME = 'Muhammad Ausaf Jamal';

/** The homepage title and the fallback description for search results. */
export const HOME_TITLE = `${SITE_NAME} · Full-Stack Software Engineer`;
export const HOME_DESCRIPTION =
  'Full-stack software engineer in Karachi building web and mobile apps with React, Next.js, Node.js, TypeScript and ASP.NET Core.';

export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  ownCard = false,
}: {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article' | 'profile';
  ownCard?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: 'en_US',
      title,
      description,
      url: path,
      ...(ownCard
        ? {}
        : { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: SITE_NAME }] }),
    },
  };
}
