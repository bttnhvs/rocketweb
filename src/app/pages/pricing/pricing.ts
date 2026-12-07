import { Component, inject } from '@angular/core';
import { PackagesSection } from '../../sections/packages';
import { FaqSection } from '../../sections/faq';
import { ContactSection } from '../../sections/contact';
import { SeoService, faqPageSchema } from '../../core/seo.service';
import faq from '../../data/faq.json';

/**
 * /arak – pricing sub-page for searches like "weboldal készítés ár".
 * Own H1, title and description; reuses the packages, FAQ and contact sections.
 */
@Component({
  selector: 'app-pricing',
  imports: [PackagesSection, FaqSection, ContactSection],
  template: `
    <div class="mx-auto flex max-w-page flex-col gap-4 px-gutter pt-16">
      <p class="m-0 text-sm font-semibold tracking-[0.08em] text-primary uppercase">Árak</p>
      <h1 class="m-0 text-[clamp(2.25rem,3.5vw,3.25rem)] font-bold">Weboldal készítés árak</h1>
      <p class="m-0 max-w-[640px] text-[19px] text-muted">
        Három csomag, fix áron. Fizethetsz havonta 0 Ft induló díjjal, vagy egyszerre – 24 hónap után az oldal végleg a tiéd.
      </p>
    </div>
    <app-packages />
    <app-faq />
    <app-contact />
  `,
})
export class Pricing {
  constructor() {
    inject(SeoService).set({
      title: 'Weboldal készítés árak 2026 – RocketWeb',
      description:
        'Weboldal készítés fix áron: Start 6 900 Ft/hó, Üzleti 11 900 Ft/hó, Pro 18 900 Ft/hó, 0 Ft induló díjjal – vagy egyszeri díjjal.',
      path: '/arak',
      jsonLd: [faqPageSchema(faq)],
    });
  }
}
