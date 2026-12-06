import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import audience from '../data/audience.json';
import { Audience } from '../models/content';
/**
 * "Kinek szól?" – data comes from data/audience.json.
 * TODO: finish the card styling; each slug becomes an SEO sub-page later.
 */
@Component({
  selector: 'app-audience',
  imports: [RevealDirective],
  template: `
    <section class="border-y border-line bg-surface">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">Kinek szól?</h2>
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          @for (item of items; track item.slug) {
            <!-- TODO: card design (alternating primary/berry tints), link to /{{ item.slug }} sub-page -->
            <a appReveal [href]="'/' + item.slug" class="rounded-card border border-line p-7 no-underline">
              <span class="block font-display text-xl font-semibold text-text">{{ item.title }}</span>
              <span class="block text-[15px] text-muted">{{ item.text }}</span>
              <span class="block text-sm font-semibold text-primary">{{ item.link }} →</span>
            </a>
          }
        </div>
      </div>
    </section>
  `,
})
export class AudienceSection {
  protected readonly items: Audience[] = audience;
}
