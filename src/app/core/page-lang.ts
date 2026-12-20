import { Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

/** True for /en and every /en/… page. */
export function isEnPath(url: string): boolean {
  const path = url.split(/[?#]/)[0];
  return path === '/en' || path.startsWith('/en/');
}

/**
 * The current page's language as a signal, for layout parts outside the pages
 * (footer, cookie notice). Call it in an injection context (field initializer).
 */
export function injectPageLang(): Signal<'hu' | 'en'> {
  const router = inject(Router);
  const url = toSignal(
    router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: router.url },
  );
  return computed(() => (isEnPath(url()) ? 'en' : 'hu'));
}
