import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import audience from '../data/audience.json';
import { Audience } from '../models/content';

/**
 * "Kinek szól?" – cards alternate primary / berry tints (design rule: accents
 * alternate). Each card links to its SEO sub-page (/weboldal-fodrasznak …).
 */
@Component({
  selector: 'app-audience',
  imports: [RevealDirective],
  template: `
    <section class="border-y border-line bg-surface">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <h2 appReveal class="m-0 max-w-[640px] text-4xl">Kinek szól?</h2>
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          @for (item of items; track item.slug; let i = $index) {
            <a
              appReveal
              [href]="'/' + item.slug"
              class="flex flex-col gap-2 rounded-card border p-7 no-underline transition-transform hover:-translate-y-1"
              [class]="i % 2 ? 'border-berry/25 bg-berry/5' : 'border-primary/25 bg-primary/5'"
              [style.transition-delay]="i * 110 + 'ms'"
            >
              <span class="font-display text-xl font-semibold text-text">{{ item.title }}</span>
              <span class="text-[15px] text-muted">{{ item.text }}</span>
              <span class="mt-auto text-sm font-semibold" [class]="i % 2 ? 'text-berry' : 'text-primary'">{{ item.link }} →</span>
            </a>
          }
        </div>
      </div>
    </section>
  `,
})
export class AudienceSection {
  protected readonly items = audience as Audience[];
}
