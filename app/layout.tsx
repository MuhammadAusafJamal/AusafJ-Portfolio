/**
 * Root layout.
 *
 * Fonts come through `next/font`, which self-hosts and subsets them at build time
 * and emits an `@font-face` with a metric-matched fallback, so there is no network
 * hop to a font host and no shift when the real face arrives.
 *
 * `styles/globals.css` is imported here and nowhere else. It carries the design
 * tokens, so every route inherits them.
 */
import type { Metadata } from 'next';
import {
  Anton,
  Archivo,
  Atkinson_Hyperlegible,
  Familjen_Grotesk,
  Fragment_Mono,
  Geist,
  Geist_Mono,
  Hanken_Grotesk,
  Instrument_Serif,
  JetBrains_Mono,
  Martian_Mono,
} from 'next/font/google';
import { LookNudge, LookPicker } from '@/components/look-picker';
import { LookRuntime } from '@/components/look-runtime';
import { ThemeProvider } from '@/components/theme-provider';
import { getSite } from '@/lib/content';
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME } from '@/lib/seo';
import { DEFAULT_THEME, LOOK_STYLESHEETS, THEMES } from '@/lib/looks';
import '@/styles/globals.css';

const sans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const mono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

/**
 * The one display face on the site—used for exactly one line per page (the hero name, a
 * case study's title). Self-hosted the same way as Geist rather than a stylesheet link, so
 * it never becomes a second network hop.
 */
const display = Instrument_Serif({
  variable: '--font-instrument-serif',
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

/**
 * The console look's faces. `preload: false` keeps them off every page's critical
 * path: the `@font-face` rules ship, but a browser only fetches a file when the
 * console class makes something use it.
 */
const consoleMono = Martian_Mono({
  variable: '--font-martian',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

const consoleSans = Hanken_Grotesk({
  variable: '--font-hanken',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

/** The riso look's faces. Not preloaded, same as the console pair. */
const risoSans = Familjen_Grotesk({
  variable: '--font-familjen',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

const risoMono = Fragment_Mono({
  variable: '--font-fragment',
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

/** Signal Blocks. Archivo carries its width axis so the hero name can stretch. */
const blocksDisplay = Archivo({
  variable: '--font-archivo',
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  preload: false,
});

const blocksSans = Atkinson_Hyperlegible({
  variable: '--font-atkinson',
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

/**
 * Suit Up. Anton for the loud lines, JetBrains Mono for captions; the body face is
 * Hanken Grotesk, already loaded above for the console look. Not preloaded.
 */
const marvelDisplay = Anton({
  variable: '--font-anton',
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

const marvelMono = JetBrains_Mono({
  variable: '--font-jetbrains',
  weight: ['400', '500'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

/**
 * `?theme=<id>` written into next-themes' storage before its own script reads it,
 * so a shared link opens in that look with no flash of the default. Unknown values
 * are ignored. It runs in <head>, ahead of the provider's script in <body>.
 *
 * The parameter is then dropped from the address bar. Left there, it wins again on
 * every reload or Back, so switching to the default with the toggle never sticks.
 *
 * The same script also:
 * - forgets a stored look that has since been turned off, so that visitor gets the
 *   default instead of a class nothing styles;
 * - adds a look's own stylesheet when it has one, marked render-blocking so the
 *   page never paints in the wrong look;
 * - for Suit Up's first homepage visit in a session, sets `intro` on <html> so the
 *   page is held under the intro from the first frame. Skipped for `#section`
 *   links and reduced motion.
 */
const THEME_FROM_QUERY = `try{var u=new URL(location.href),t=u.searchParams.get('theme'),T=${JSON.stringify(
  THEMES
)};if(t!==null){if(T.indexOf(t)>-1)localStorage.setItem('theme',t);u.searchParams.delete('theme');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}t=localStorage.getItem('theme');if(t!==null&&t!=='system'&&T.indexOf(t)<0){localStorage.removeItem('theme');t=null}t=t||${JSON.stringify(
  DEFAULT_THEME
)};var c=${JSON.stringify(
  LOOK_STYLESHEETS
)}[t];if(c){var l=document.createElement('link');l.rel='stylesheet';l.href=c;l.setAttribute('blocking','render');document.head.appendChild(l)}if(t==='marvel'&&location.pathname==='/'&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('suit-intro')){document.documentElement.classList.add('intro');history.scrollRestoration='manual'}}catch(e){}`;

/**
 * Read from `content/data/site.json` rather than written out here, so the name,
 * the positioning line, and the domain have exactly one source. `metadataBase` is
 * what turns every relative OG image and canonical path elsewhere in the app into
 * an absolute URL; without it a share preview resolves against nothing.
 *
 * No `alternates.canonical` here. Metadata is inherited, so a canonical set on the
 * root layout is inherited by every route below it, and each case study ends up
 * declaring the homepage as its canonical version—which asks Google to drop it
 * from the index. Every page sets its own instead.
 *
 * No `openGraph.images` either. `app/opengraph-image.tsx` supplies those for this
 * segment, and `pageMetadata` handles the routes below it.
 */
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();

  return {
    metadataBase: new URL(site.url),
    title: {
      default: HOME_TITLE,
      template: `%s · ${SITE_NAME}`,
    },
    description: HOME_DESCRIPTION,
    openGraph: {
      type: 'profile',
      siteName: SITE_NAME,
      locale: 'en_US',
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      url: site.url,
    },
    // No title or description here. They would be inherited by every route and
    // show the homepage's words on a case study's card.
    twitter: { card: 'summary_large_image' },
    // Bing Webmaster Tools ownership check.
    verification: { other: { 'msvalidate.01': 'E57B46CC97997DCEA3B2964E91978E7D' } },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // `suppressHydrationWarning` on <html> is required once next-themes writes the
  // theme class before React hydrates.
  //
  // On <body> it covers browser extensions that mutate the DOM before hydration:
  // ColorZilla adds `cz-shortcut-listen`, Grammarly adds `data-gr-*`. The server
  // HTML cannot contain those, so React reports a mismatch on every load. It only
  // suppresses attribute diffs on this element, not anything React renders inside.
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${display.variable} ${consoleMono.variable} ${consoleSans.variable} ${risoSans.variable} ${risoMono.variable} ${blocksDisplay.variable} ${blocksSans.variable} ${marvelDisplay.variable} ${marvelMono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_FROM_QUERY }} />
      </head>
      <body suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only rounded-card bg-accent px-4 py-2 text-bg focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50"
        >
          Skip to content
        </a>
        <ThemeProvider>
          {children}
          <LookPicker />
          <LookNudge />
          <LookRuntime />
        </ThemeProvider>
      </body>
    </html>
  );
}
