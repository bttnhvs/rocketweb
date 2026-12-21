import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { injectPageLang } from '../core/page-lang';

/**
 * Scroll helpers, shown on every page:
 * - a thin progress bar on top of the (sticky) header: how far down the page you are;
 * - a round "back to top" button in the bottom-right corner after scrolling down.
 *
 * One passive scroll listener updates two signals; requestAnimationFrame makes
 * sure we do the work at most once per frame. The bar moves with transform
 * (scaleX), which is cheap for the browser (no layout).
 * afterNextRender: the site is prerendered, and there is no window on the server.
 */
@Component({
  selector: 'app-scroll-ui',
  template: `
    <!-- Decorative for screen readers: the scrollbar already tells them the position. -->
    <div aria-hidden="true" class="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
      <div class="h-full origin-left bg-[#3fd0c4]" [style.transform]="'scaleX(' + progress() + ')'"></div>
    </div>

    <button
      type="button"
      [attr.aria-label]="lang() === 'en' ? 'Back to top' : 'Vissza az oldal tetejére'"
      (click)="toTop()"
      class="fixed right-5 bottom-5 z-30 grid size-12 place-items-center rounded-full btn-icon shadow-[0_8px_20px_-8px_rgba(11,42,51,0.45)] transition-[opacity,translate] duration-300"
      [class]="showTop() ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'"
      [attr.tabindex]="showTop() ? null : -1"
      [attr.aria-hidden]="showTop() ? null : 'true'"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  `,
})
export class ScrollUi {
  /** 0 → 1: share of the page scrolled. */
  protected readonly lang = injectPageLang();
  protected readonly progress = signal(0);
  protected readonly showTop = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let frame = 0;
      const update = () => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        this.progress.set(max > 0 ? Math.min(1, window.scrollY / max) : 0);
        this.showTop.set(window.scrollY > 600);
      };
      const onScroll = () => (frame ||= requestAnimationFrame(update));

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      update();
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        cancelAnimationFrame(frame);
      });
    });
  }

  protected toTop(): void {
    // Keyboard users continue from the top of the page, not from the hidden button.
    // Focus first: focusing during a smooth scroll would cancel the scroll.
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
}
