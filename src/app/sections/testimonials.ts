import { Component } from '@angular/core';

/**
 * Testimonials – only real, approved quotes.
 * Tip: add data/testimonials.json and render the section with @if (items.length).
 */
@Component({
  selector: 'app-testimonials',
  template: `
    <section class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
      <h2 class="m-0 text-4xl">Vélemények</h2>
      <!-- TODO: only real, approved client quotes (name + business). Hide the section until you have one. -->
      <p class="m-0 text-muted">[Valódi ügyfélvélemény helye – csak engedéllyel, valós névvel.]</p>
    </section>
  `,
})
export class TestimonialsSection {

}
