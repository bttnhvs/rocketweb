import { booleanAttribute, Component, computed, input } from '@angular/core';

/**
 * The common start of every sub-page: small eyebrow label, big H1 with the
 * berry dot, one intro sentence. Extra content (e.g. buttons) can be projected.
 * Entrance animation: .page-intro in styles.css.
 * `narrow`: aligns with the 780px column of the legal pages.
 */
@Component({
  selector: 'app-page-intro',
  template: `
    <div class="page-intro mx-auto flex flex-col gap-4 px-gutter pt-16 pb-10" [class]="narrow() ? 'max-w-[780px]' : 'max-w-page'">
      <p class="m-0 text-sm font-semibold tracking-[0.08em] text-primary uppercase">{{ eyebrow() }}</p>
      <h1 class="m-0 max-w-[820px] text-[clamp(2.25rem,3.5vw,3.25rem)] font-bold">
        {{ title() }}@if (dot()) {<span class="text-berry" aria-hidden="true">.</span>}
      </h1>
      @if (intro()) {
        <p class="m-0 max-w-[860px] text-[19px] text-muted">{{ intro() }}</p>
      }
      <ng-content />
    </div>
  `,
})
export class PageIntro {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly intro = input('');
  readonly narrow = input(false, { transform: booleanAttribute });

  /** No extra dot when the title already ends with punctuation. */
  protected readonly dot = computed(() => !/[.?!]$/.test(this.title()));
}
