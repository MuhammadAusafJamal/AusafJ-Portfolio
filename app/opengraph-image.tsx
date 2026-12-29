/**
 * The homepage share card, and the fallback for any route without its own.
 *
 * A route that declares its own `openGraph` does not inherit this file, so
 * `pageMetadata` in `lib/seo.ts` points those routes back at it. Routes with their own card
 * file leave the image out of their config, so the file applies.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { getSite } from '@/lib/content';
import { Card, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og/card';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Muhammad Ausaf Jamal — software engineer';

export default async function Image() {
  const site = await getSite();
  const art = await readFile(path.join(process.cwd(), 'lib/og/background.png'));

  return new ImageResponse(
    <Card
      title={site.name}
      subtitle={site.positioning}
      eyebrow="Portfolio"
      name={site.location}
      url={site.url}
      background={`data:image/png;base64,${art.toString('base64')}`}
    />,
    size
  );
}
