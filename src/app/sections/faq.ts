import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import faq from '../data/faq.json';
import { FaqItem } from '../models/content';
/**
 * FAQ – native <details>, already accessible.
 * TODO: add FAQPage schema.org JSON-LD generated from the same data (SEO).
 */
@Component({
  selector: 'app-faq',
  imports: [RevealDirective],
  template: `
    <section id="gyik" class="border-t border-line bg-soft">
      <div class="mx-auto flex max-w-[860px] flex-col gap-8 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">Gyakori kérdések</h2>
        <div>
          @for (q of items; track q.question) {
            <details class="border-b border-line py-5">
              <summary class="font-display text-[19px] font-semibold">{{ q.question }}</summary>
              <p class="m-0 mt-3 text-muted">{{ q.answer }}</p>
            </details>
          }
        </div>
      </div>
    </section>
  `,
})
export class FaqSection {
  protected readonly items: FaqItem[] = faq;
}
