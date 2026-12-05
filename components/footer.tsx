/**
 * Footer.
 *
 * Carries the build timestamp and a link to the source. Both are quiet signals: a
 * date proves the site is maintained, and a source link says the code holds up to
 * being read.
 *
 * The timestamp is evaluated when the page is built, which is exactly what it
 * claims to be.
 *
 * "Explore another look" opens the site-wide look picker (`components/look-picker.tsx`).
 *
 * The Suit Up look has a bigger footer: link columns, a back-to-top link, and a
 * post-credits scene. That block is in the HTML for everyone but `display: none` until the
 * look's stylesheet shows it, so other looks pay a few hundred bytes and nothing else.
 */
import Link from 'next/link';
import type { Social } from '@ausaf/schema/types';
import { Palette } from 'lucide-react';
import { HAS_LOOKS, LOOK_PICKER_ID } from '@/components/look-picker';
import { Mark } from '@/components/ui/mark';
import { getSite } from '@/lib/content';

const BUILT_AT = new Date().toISOString().slice(0, 10);

const PAGES = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/resume', label: 'Resume' },
  { href: '/contact', label: 'Contact' },
];

export async function Footer({ name, socials }: { name: string; socials: Social[] }) {
  const site = await getSite();
  const source = socials.find((social) => social.platform === 'GitHub');

  return (
    <footer className="site-foot border-t border-border">
      <div className="foot-default mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-5 py-8 font-mono text-xs text-subtle md:px-8">
        <p>
          {name} · {BUILT_AT.slice(0, 4)}
        </p>
        <p className="flex flex-wrap items-center gap-4">
          <span>Last deployed {BUILT_AT}</span>
          {HAS_LOOKS && (
            <button
              type="button"
              popoverTarget={LOOK_PICKER_ID}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3 py-1.5 text-muted transition-colors duration-micro ease-standard hover:border-border-strong hover:text-text"
            >
              <Palette size={14} aria-hidden />
              Explore another look
            </button>
          )}
          {source !== undefined && (
            <a
              href={`${source.url}/AusafJ-Portfolio`}
              target="_blank"
              rel="noreferrer"
              className="text-muted"
            >
              Source
            </a>
          )}
        </p>
      </div>

      <div className="foot-marvel hidden">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link className="lockup" href="/">
              <Mark />
              <span>
                <b>{name}</b>
                <small>End to end</small>
              </span>
            </Link>
            <p>{site.positioning}</p>
          </div>
          <nav className="foot-col" aria-label="Pages">
            <h2>Pages</h2>
            <ul>
              {PAGES.map((page) => (
                <li key={page.href}>
                  <Link href={page.href}>{page.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="foot-col" aria-label="Elsewhere">
            <h2>Elsewhere</h2>
            <ul>
              {socials.map((social) => (
                <li key={social.platform}>
                  <a href={social.url} target="_blank" rel="noreferrer">
                    {social.platform} <span aria-hidden>↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="foot-col foot-contact">
            <h2>Contact</h2>
            <a className="foot-mail" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <span>{site.availabilityLabel}</span>
            {HAS_LOOKS && (
              <button type="button" popoverTarget={LOOK_PICKER_ID} className="look-wide">
                <Palette size={16} aria-hidden />
                Explore another look
              </button>
            )}
          </div>
        </div>
        <div className="foot-base">
          <span>
            © {BUILT_AT.slice(0, 4)} {name}
          </span>
          <a className="top" href="#main">
            Back to top <i aria-hidden>↑</i>
          </a>
        </div>
        <details className="post-credits">
          <summary>
            <span className="pc-open">Stay for the post-credits scene</span>
            <span className="pc-close">Close the post-credits scene ×</span>
          </summary>
          <div className="pc-body">
            <p>
              Thanks for reading this far. If something here caught your eye,{' '}
              <a href={`mailto:${site.email}`}>email me</a>.
            </p>
          </div>
        </details>
      </div>
    </footer>
  );
}
