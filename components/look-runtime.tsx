'use client';

/**
 * Loads a look's script, for the one look that has any.
 *
 * Suit Up's motion (the intro, the WebGL hero, the cursor, the header that hides
 * on scroll) is plain DOM code in `lib/marvel/runtime.ts`. This component renders
 * nothing. After hydration it checks the class next-themes put on <html> and, only
 * when it is `marvel`, imports that module as a separate chunk. Every other visitor
 * downloads this component and nothing more.
 *
 * It re-runs on each client-side navigation, since each page has its own elements
 * to wire up, and the previous page's listeners are removed first.
 */
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export function LookRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    if (!document.documentElement.classList.contains('marvel')) return;
    let stopped = false;
    let cleanup: (() => void) | undefined;
    void import('@/lib/marvel/runtime').then(({ mount }) => {
      if (!stopped) cleanup = mount();
    });
    return () => {
      stopped = true;
      cleanup?.();
    };
  }, [pathname]);

  return null;
}
