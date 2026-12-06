import { Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Scroll reveal: <div appReveal="left">…</div>
 * Styles live in styles.css (.reveal / .is-visible).
 *
 * TODO (you): implement it! Hints:
 *  1. In afterNextRender (browser only) create an IntersectionObserver.
 *  2. When the element intersects, add the `is-visible` class and unobserve it.
 *  3. Disconnect the observer when the directive is destroyed (DestroyRef).
 *  4. If IntersectionObserver is missing, simply add `is-visible` straight away.
 * Until then the element is shown immediately, so nothing stays hidden.
 */
@Directive({
  selector: '[appReveal]',
  host: {
    class: 'reveal',
    '[attr.data-reveal]': 'appReveal() || "up"',
  },
})
export class RevealDirective {
  readonly appReveal = input<'up' | 'left' | 'right' | ''>('');
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => {
      // Temporary: show at once. Replace with the IntersectionObserver version.
      this.el.nativeElement.classList.add('is-visible');
    });
  }
}
