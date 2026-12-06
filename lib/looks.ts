/**
 * Alternate looks.
 *
 * A look is a full theme beyond light and dark: its own palette, fonts, shape, and
 * motion, switched on with `?theme=<id>` and remembered by next-themes after that.
 * Each one is a class on <html> and gets its own page at `/style-guide/<id>`.
 *
 * This list is the only place a look is registered. The theme provider, the
 * `?theme=` script in the root layout, the look picker, and the style guide routes
 * all read it.
 *
 * Turning looks on and off:
 * - `enabled: false` archives a look: it leaves the picker, `?theme=<id>` does
 *   nothing, and a visitor who had it saved gets the default. Its CSS and style
 *   guide copy stay in the repo, so bringing it back is a one-word change.
 *   Console, Riso and Signal Blocks are archived this way.
 * - With every look disabled the site has one design, and the picker buttons hide.
 * - `DEFAULT_THEME` is what a first visit gets. Point it at a look's id to make that
 *   look the site's design; the default look stays one click away in the picker
 *   unless it is the only option left.
 *
 * Most looks live in `styles/globals.css`. A heavier look sets `stylesheet` instead:
 * that file is fetched only while the look is active, so it never costs a visitor
 * on any other look.
 */
type Look = {
  id: string;
  label: string;
  summary: string;
  enabled: boolean;
  stylesheet?: string;
};

export const LOOKS = [
  {
    id: 'console',
    label: 'Console',
    summary: 'A warm amber terminal. Monospace headings, square corners, a blinking caret.',
    enabled: false,
  },
  {
    id: 'riso',
    label: 'Riso',
    summary:
      'A risograph zine. Halftone paper, pink and blue ink, cards taped up slightly crooked.',
    enabled: false,
  },
  {
    id: 'blocks',
    label: 'Signal Blocks',
    summary: 'Transit signage. A cobalt hero band, wide uppercase type, hard offset shadows.',
    enabled: false,
  },
  {
    id: 'marvel',
    label: 'Suit Up',
    summary: 'A comic book with a HUD. Red and charcoal, halftone, panels that swing in.',
    enabled: true,
    stylesheet: '/looks/marvel.css',
  },
] as const satisfies readonly Look[];

export type LookId = (typeof LOOKS)[number]['id'];

/** The looks a visitor can actually switch to. */
export const ENABLED_LOOKS = LOOKS.filter((look) => look.enabled);

/** What a first visit gets: `dark` for the default look, or an enabled look's id. */
export const DEFAULT_THEME: string = 'dark';

/** Every value next-themes accepts. `system` stays valid for the plain toggle. */
export const THEMES: string[] = ['light', 'dark', ...ENABLED_LOOKS.map((look) => look.id)];

/** Theme id to stylesheet URL, for the looks that load their CSS on demand. */
export const LOOK_STYLESHEETS: Record<string, string> = Object.fromEntries(
  ENABLED_LOOKS.flatMap((look) => ('stylesheet' in look ? [[look.id, look.stylesheet]] : []))
);

/** The "another look" bubble's element id, shared by its markup and `LookRuntime`, which opens it. */
export const LOOK_NUDGE_ID = 'look-nudge';
