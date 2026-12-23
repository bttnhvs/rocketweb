import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { injectPageLang } from '../core/page-lang';

/**
 * Scroll helpers, shown on every page:
 * - a petrol → berry progress bar on top of the (sticky) header: how far down the page you are;
 * - a rocket as "back to top" button in the bottom-right corner after scrolling down. Its engine
 *   lights up on hover/focus, and on click it takes off while the page scrolls up. On phones it
 *   would cover the content (e.g. the FAQ arrows), so there it shows only while scrolling up.
 *
 * One passive scroll listener updates two signals; requestAnimationFrame makes
 * sure we do the work at most once per frame. The bar is always full
 * width and clip-path uncovers it (no layout), so the colours stay in place instead of stretching.
 * afterNextRender: the site is prerendered, and there is no window on the server.
 */
@Component({
  selector: 'app-scroll-ui',
  template: `
    <!-- Decorative for screen readers: the scrollbar already tells them the position. -->
    <div aria-hidden="true" class="pointer-events-none fixed inset-x-0 top-0 z-50 h-[5px]">
      <div class="bar h-full" [style.clip-path]="'inset(0 ' + (1 - progress()) * 100 + '% 0 0)'"></div>
    </div>

    <button
      type="button"
      [attr.aria-label]="lang() === 'en' ? 'Back to top' : 'Vissza az oldal tetejére'"
      (click)="toTop()"
      class="rocket fixed right-4 bottom-4 z-30 grid h-20 w-14 place-items-center rounded-2xl transition-[opacity,translate] duration-300"
      [class.launch]="launching()"
      [class]="showTop() || launching() ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'"
      [attr.tabindex]="showTop() ? null : -1"
      [attr.aria-hidden]="showTop() ? null : 'true'"
    >
      <!-- The logo rocket (same drawing as public/cursor-rocket.svg), pointing up. The white outline keeps it visible on dark sections. -->
      <svg width="46" height="69" viewBox="12 4 40 60" aria-hidden="true" class="overflow-visible" (animationend)="landed($event)">
        <g class="flame">
          <path d="M26 44 Q32 70 38 44 Z" fill="#f472b6" />
          <path d="M29 44 Q32 59 35 44 Z" fill="#7fd6df" />
        </g>
        <g stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round">
          <path d="M24 35 L15 47 L25 43 Z M40 35 L49 47 L39 43 Z" fill="#9d174d" />
          <path d="M32 6 C41 16 43 30 40 43 L24 43 C21 30 23 16 32 6 Z" fill="#005f73" />
          <circle cx="32" cy="25" r="5" fill="#ffffff" stroke="none" />
        </g>
      </svg>
    </button>
  `,
  styles: `
    /* The two colours of the home page rocket: petrol body, berry fins. oklab keeps the middle clean. */
    .bar { background: linear-gradient(90deg in oklab, #005f73, #9d174d); }

    .rocket svg { transition: transform 0.3s ease; }
    .flame { transform-origin: 32px 44px; transform: scaleY(0.45); transition: transform 0.25s ease; }
    .rocket:hover svg, .rocket:focus-visible svg { transform: translateY(-6px); }
    .rocket:hover .flame, .rocket:focus-visible .flame, .launch .flame { transform: scaleY(1); }
    .launch svg { animation: launch 0.9s cubic-bezier(0.5, 0, 0.8, 0.4) forwards; }
    @keyframes launch {
      20% { transform: translateY(6px); }
      100% { transform: translateY(-110vh); }
    }
    @media (prefers-reduced-motion: reduce) {
      .rocket svg, .flame { transition: none; }
      .rocket:hover svg, .rocket:focus-visible svg { transform: none; }
    }
  `,
})
export class ScrollUi {
  protected readonly lang = injectPageLang();
  /** 0 → 1: share of the page scrolled. */
  protected readonly progress = signal(0);
  protected readonly showTop = signal(false);
  protected readonly launching = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const phone = window.matchMedia('(max-width: 639px)');
      let frame = 0;
      let lastY = window.scrollY;
      const update = () => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        this.progress.set(max > 0 ? Math.min(1, window.scrollY / max) : 0);
        const up = window.scrollY < lastY;
        lastY = window.scrollY;
        this.showTop.set(window.scrollY > 600 && (!phone.matches || up));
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
    this.launching.set(!reduce);
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  /** The rocket is out of the picture: put it back for the next time. */
  protected landed(event: AnimationEvent): void {
    if (event.target === event.currentTarget) this.launching.set(false);
  }
}
