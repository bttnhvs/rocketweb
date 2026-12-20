import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import audience from '../data/audience.json';
import { Audience } from '../models/content';

/**
 * "Kinek szól?" – a horizontally scrolling row of audience cards (CSS scroll-snap,
 * so it works with touch, trackpad and the keyboard without a carousel library).
 * The ← → buttons scroll by roughly one screen; they are disabled at the ends.
 * Cards alternate primary / berry tints (design rule: accents alternate) and link
 * to their SEO sub-page (/weboldal-fodrasznak …).
 */
@Component({
  selector: 'app-audience',
  imports: [RevealDirective],
  template: `
    <section class="border-y border-line bg-surface">
      <div class="mx-auto flex max-w-page flex-col gap-8 px-gutter py-section">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="flex flex-col gap-2">
            <h2 appReveal class="m-0 text-4xl">Kinek szól?</h2>
            <p class="m-0 text-muted">{{ items.length }} szakma, és ezer másik – ha a tiéd nincs köztük, az se baj.</p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="btn-icon grid size-11 place-items-center rounded-full disabled:opacity-40" aria-label="Előző szakmák" [disabled]="atStart()" (click)="scroll(-1)">←</button>
            <button type="button" class="btn-icon grid size-11 place-items-center rounded-full disabled:opacity-40" aria-label="Következő szakmák" [disabled]="atEnd()" (click)="scroll(1)">→</button>
          </div>
        </div>

        <ul
          #row
          (scroll)="update()"
          tabindex="0"
          aria-label="Szakmák, akiknek weboldalt készítek"
          class="-mx-2 m-0 flex snap-x snap-mandatory list-none gap-5 overflow-x-auto scroll-smooth px-2 pt-1 pb-4 [scrollbar-width:thin] motion-reduce:scroll-auto"
        >
          @for (item of items; track item.slug; let i = $index) {
            <li class="w-[min(280px,80vw)] shrink-0 snap-start">
              <a
                [href]="'/' + item.slug"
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
      </div>
    </section>
  `,
})
export class AudienceSection {
  protected readonly items = audience as Audience[];
  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(false);
  private readonly row = viewChild.required<ElementRef<HTMLElement>>('row');

  protected scroll(dir: 1 | -1): void {
    const el = this.row().nativeElement;
    el.scrollBy({ left: dir * el.clientWidth * 0.9 });
  }

  /** Keep the arrow buttons in sync with the scroll position. */
  protected update(): void {
    const el = this.row().nativeElement;
    this.atStart.set(el.scrollLeft < 8);
    this.atEnd.set(el.scrollLeft + el.clientWidth > el.scrollWidth - 8);
  }
}
