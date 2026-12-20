import { Component, signal } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import audience from '../data/audience.json';
import { Audience } from '../models/content';

/**
 * "Kinek szól?" – an endless, slowly scrolling row (marquee) of audience cards.
 * How it works: the list is rendered twice in one track and the track moves by
 * -50% in a CSS animation, so when the first copy has scrolled out the second one
 * is exactly in its place and the loop restarts invisibly. Only the first copy is
 * visible to screen readers / keyboard; the copy is aria-hidden and not focusable.
 * Accessibility: pauses on hover and keyboard focus, has a pause button (moving
 * content longer than 5 s needs one), and with prefers-reduced-motion it becomes
 * a static wrapping grid.
 */
@Component({
  selector: 'app-audience',
  imports: [RevealDirective],
  template: `
    <section class="border-y border-line bg-surface py-10 md:py-14">
      <div class="mx-auto flex max-w-page flex-col gap-8 px-gutter pt-section">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="flex flex-col gap-2">
            <h2 appReveal class="m-0 text-4xl">Kinek szól?</h2>
            <p class="m-0 text-muted">{{ items.length }} szakma, és még sok más – ha a tiéd nincs köztük, az se baj.</p>
          </div>
          <button
            type="button"
            class="btn-icon grid size-11 place-items-center rounded-full motion-reduce:hidden"
            [attr.aria-label]="paused() ? 'Görgetés indítása' : 'Görgetés megállítása'"
            [attr.aria-pressed]="paused()"
            (click)="paused.set(!paused())"
          >
            @if (paused()) {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8Z" /></svg>
            } @else {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
            }
          </button>
        </div>
      </div>

      <!-- The row runs only inside the content width (max-w-page), with soft faded edges. -->
      <div class="mx-auto max-w-page px-gutter pt-8 pb-section">
      <div class="marquee overflow-hidden" [class.paused]="paused()">
        <div class="track">
          @for (copy of [0, 1]; track copy) {
            <ul class="m-0 flex list-none gap-5 p-0 pr-5" [attr.aria-hidden]="copy === 1 ? 'true' : null" [attr.aria-label]="copy === 0 ? 'Szakmák, akiknek weboldalt készítek' : null">
              @for (item of items; track item.slug; let i = $index) {
                <li class="w-[280px] shrink-0">
                  <a
                    [href]="'/' + item.slug"
                    [attr.tabindex]="copy === 1 ? -1 : null"
                    class="flex h-full flex-col gap-2 rounded-card border p-7 no-underline transition-transform hover:-translate-y-1"
                    [class]="i % 2 ? 'border-berry/25 bg-berry/5' : 'border-primary/25 bg-primary/5'"
                  >
                    <span class="font-display text-xl font-semibold text-text">{{ item.title }}</span>
                    <span class="text-[15px] text-muted">{{ item.text }}</span>
                    <span class="mt-auto pt-2 text-sm font-semibold" [class]="i % 2 ? 'text-berry' : 'text-primary'">{{ item.link }} →</span>
                  </a>
                </li>
              }
            </ul>
          }
        </div>
      </div>
      </div>
    </section>
  `,
  styles: `
    .marquee {
      /* Fade the cards in and out at the two ends. */
      mask-image: linear-gradient(to right, transparent, #000 48px, #000 calc(100% - 48px), transparent);
    }
    .track {
      display: flex;
      width: max-content;
      padding-top: 4px; /* room for the hover lift */
      animation: marquee 70s linear infinite;
    }
    /* Pause on hover, on keyboard focus inside, and with the button. */
    .marquee:hover .track,
    .marquee:focus-within .track,
    .marquee.paused .track {
      animation-play-state: paused;
    }
    @keyframes marquee {
      to { transform: translateX(-50%); }
    }
    /* No motion wanted: a normal wrapping grid, without the duplicate copy. */
    @media (prefers-reduced-motion: reduce) {
      .marquee { mask-image: none; }
      .track {
        animation: none;
        width: auto;
      }
      .track > ul { flex-wrap: wrap; padding-right: 0; }
      .track > ul[aria-hidden] { display: none; }
    }
  `,
})
export class AudienceSection {
  protected readonly items = audience as Audience[];
  protected readonly paused = signal(false);
}
