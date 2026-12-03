/**
 * The AJ mark, as SVG source.
 *
 * One definition, three consumers: the browser favicon, the iOS home-screen icon,
 * and the mark in the nav. The icons need different corner radii (Chrome renders the
 * tile as authored, iOS applies its own rounded mask over a full-bleed square), so
 * the radius is the only parameter for them.
 *
 * The mark is one continuous stroke: up the A, down its right leg, round the bowl of
 * the J and up its stem. The red crossbar is drawn first so the legs cover its ends.
 * This is the flat version. The brand files also have a folded and a deep version,
 * but at favicon and nav sizes that shading turns to mud.
 *
 * It is drawn as stroked paths rather than set as `<text>`, because an icon cannot
 * load a webfont and a text element would render in whatever the OS substitutes.
 *
 * Colours are restated here rather than read from `globals.css` because an icon is
 * a standalone file with no stylesheet. The red is the brand red, the same in every
 * look; the tile is the dark theme's background.
 */

/** Paths in the mark's own 0–100 box. Shared with the nav so the two never drift. */
export const MARK_STROKE = 'M7 88 L30 12 L50 80 Q54 90 66 90 Q84 90 84 72 V12';
export const MARK_BAR = 'M18 63 H44';
export const MARK_VIEWBOX = '-1 4 93 94';
export const BRAND_RED = '#e62429';

export function mark({ radius }: { radius: number }): string {
  // The stroke spans x 0–91 and y 5–97 in its own box. Scaled by .42 and centred,
  // it sits in the 64-unit tile with even room on every side.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="${radius}" fill="#0b0b0c"/>
  <g transform="translate(12.9 10.6) scale(.42)" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">
    <path d="${MARK_BAR}" stroke="${BRAND_RED}"/>
    <path d="${MARK_STROKE}" stroke="#f2f0eb"/>
  </g>
</svg>
`;
}
