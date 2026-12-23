import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Scroll reveal: <div appReveal="left">…</div>
 * Styles live in styles.css (.reveal / .is-visible). The hidden start state
 * only applies when JavaScript runs (`html.js`), so without JS – or for a
 * crawler – every section is simply visible.
 *
 * `rise` is for content that can be on the first screen (blog covers): it only
 * slides and never waits for JavaScript to be painted. The fade is added
 * (.is-below) only to elements that start below the viewport.
 *
 * Why afterNextRender: the site is prerendered on the server, where there is
 * no IntersectionObserver. This hook only runs in the browser.
 */
@Directive({
  selector: '[appReveal]',
  host: {
    class: 'reveal',
    '[attr.data-reveal]': 'appReveal() || "up"',
  },
})
export class RevealDirective {
  readonly appReveal = input<'up' | 'left' | 'right' | 'rise' | ''>('');
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const element = this.el.nativeElement;

      // Old browser: show at once rather than never.
      if (!('IntersectionObserver' in window)) {
        element.classList.add('is-visible');
        return;
      }

      if (this.appReveal() === 'rise' && element.getBoundingClientRect().top >= window.innerHeight) {
        element.classList.add('is-below');
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              element.classList.add('is-visible');
              // Animate once: no need to keep watching.
              observer.unobserve(element);
            }
          }
        },
        // Start a little before the element is fully in view.
        { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
      );
      observer.observe(element);

      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
