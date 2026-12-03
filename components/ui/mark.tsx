/**
 * The AJ mark, inline. The stroke takes the text colour so it fits every look and
 * theme; only the crossbar keeps the brand red. Decorative by default, because the
 * link or heading around it carries the accessible name.
 */
import { BRAND_RED, MARK_BAR, MARK_STROKE, MARK_VIEWBOX } from '@/lib/og/mark';

export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      aria-hidden
      className={className}
      fill="none"
      strokeWidth={14}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={MARK_BAR} stroke={BRAND_RED} />
      <path d={MARK_STROKE} stroke="currentColor" />
    </svg>
  );
}
