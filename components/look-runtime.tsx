'use client';

/**
 * Loads a look's script, for the one look that has any.
 *
 * Suit Up's motion (the intro, the WebGL hero, the cursor, the header that hides
 * on scroll) is plain DOM code in `lib/marvel/runtime.ts`. This component renders
 * nothing. After hydration it checks the class next-themes put on <html> and, only
 * when it is `marvel`, imports that module as a separate chunk. Every other visitor
 * downloads this component, plus the few lines that time the look nudge.
 *
 * It re-runs on each client-side navigation, since each page has its own elements
 * to wire up, and the previous page's listeners are removed first.
 */
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { LOOK_NUDGE_ID } from '@/lib/looks';

export function LookRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    if (!document.documentElement.classList.contains('marvel')) return armNudge();
    // Been here already, so the bubble on the default look has nothing to tell them.
    rememberNudge('done');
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

/**
 * The bubble's history. In localStorage: `once` after its first showing, `done`
 * after its second or after a visit to Suit Up. In sessionStorage: a mark that it
 * already showed during this visit, so "Maybe later" means a later visit.
 */
const NUDGE_SEEN = 'look-nudge';

function rememberNudge(value: 'once' | 'done') {
  try {
    localStorage.setItem(NUDGE_SEEN, value);
    sessionStorage.setItem(NUDGE_SEEN, '1');
  } catch {
    // Storage is blocked. The bubble can turn up again, which does no harm.
  }
}

/**
 * On the default look, opens the "another look" bubble once the visitor scrolls
 * most of a screen or has stayed ten seconds, whichever comes first. It shows on
 * two visits at most, and never once they have been on Suit Up.
 */
function armNudge() {
  const nudge = document.getElementById(LOOK_NUDGE_ID);
  let seen: string | null;
  try {
    seen = localStorage.getItem(NUDGE_SEEN);
    if (!nudge || seen === 'done' || (seen && sessionStorage.getItem(NUDGE_SEEN))) return;
  } catch {
    return;
  }

  const show = () => {
    // Wait rather than shove aside a menu or the picker the visitor has open.
    if (document.querySelector(':popover-open')) return;
    stop();
    nudge.showPopover();
    // Hang it under the palette button, kept 16px inside the screen, with the tail
    // over the button's middle.
    const button = document
      .querySelector('.site-head .look-picker-trigger')
      ?.getBoundingClientRect();
    if (button) {
      const width = nudge.offsetWidth;
      const max = document.documentElement.clientWidth - 16 - width;
      const left = Math.max(16, Math.min(button.right + 8 - width, max));
      nudge.style.left = `${left}px`;
      nudge.style.top = `${button.bottom + 12}px`;
      nudge.style.setProperty('--tail', `${button.left + button.width / 2 - left - 6}px`);
    }
    rememberNudge(seen ? 'done' : 'once');
  };
  const onScroll = () => {
    if (scrollY > innerHeight * 0.6) show();
  };
  const timer = setInterval(show, 10_000);
  addEventListener('scroll', onScroll, { passive: true });
  function stop() {
    clearInterval(timer);
    removeEventListener('scroll', onScroll);
  }
  return stop;
}
