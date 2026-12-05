'use client';

/**
 * Theme provider.
 *
 * `attribute="class"` writes `light` or `dark` onto <html>, which is what
 * `styles/globals.css` keys the light palette off—`:root` carries the dark
 * values and `.light` overrides them. Nothing else needs to know the theme.
 *
 * `disableTransitionOnChange` suppresses token transitions during the swap;
 * without it every colour on the page animates at once and the toggle reads as
 * a smear rather than a switch.
 *
 * One of the three client components the performance budget permits—this, the
 * theme toggle, and the command palette.
 */
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { DEFAULT_THEME, THEMES } from '@/lib/looks';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      themes={THEMES}
      defaultTheme={DEFAULT_THEME}
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
