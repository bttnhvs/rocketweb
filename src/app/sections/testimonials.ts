import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import testimonials from '../data/testimonials.json';
import { Testimonial } from '../models/content';

/**
 * Testimonials – ONLY real, approved quotes (name + business, with permission).
 * data/testimonials.json is empty on purpose: the whole section stays hidden
 * until the first real quote is added there.
 */
@Component({
  selector: 'app-testimonials',
  imports: [RevealDirective],
  template: `
    @if (items.length) {
      <section class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">Vélemények</h2>
        <div class="grid gap-6 md:grid-cols-2">
          @for (t of items; track t.name; let i = $index) {
            <figure appReveal class="m-0 flex flex-col gap-4 rounded-card border border-line bg-surface p-8">
              <blockquote class="m-0 text-lg">„{{ t.quote }}”</blockquote>
              <figcaption class="text-sm text-muted">
                <span class="font-semibold" [class]="i % 2 ? 'text-berry' : 'text-primary'">{{ t.name }}</span> · {{ t.business }}
              </figcaption>
            </figure>
          }
        </div>
      </section>
    }
  `,
})
export class TestimonialsSection {
  protected readonly items = testimonials as Testimonial[];
}
