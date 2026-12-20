import { Component, inject } from '@angular/core';
import { PackagesSection } from '../../sections/packages';
import { ComparisonSection } from '../../sections/comparison';
import { FaqSection } from '../../sections/faq';
import { ContactSection } from '../../sections/contact';
import { RevealDirective } from '../../shared/reveal.directive';
import { SeoService, faqPageSchema } from '../../core/seo.service';
import faq from '../../data/faq.json';

/** The two ways to pay, side by side (same facts as the terms under the cards). */
const BILLING_MODES = [
  {
    title: 'Havidíjas',
    lead: 'Ha nem akarsz egyszerre nagyobb összeget kiadni.',
    points: [
      '0 Ft induló díj – az első havidíjat átadás után fizeted',
      'Tárhely, SSL, napi mentés és havi módosítási keret benne van',
      'Minimum 12 hónap, utána havonta lemondható',
      '24 hónap után az oldal végleg a tiéd',
      'Bármikor válthatsz nagyobb csomagra',
    ],
  },
  {
    title: 'Egyszeri díj',
    lead: 'Ha szeretnéd, hogy az oldal az első naptól a tiéd legyen.',
    points: [
      '50% előleg kezdéskor, 50% átadáskor',
      'Az oldal és a domain az első naptól a tiéd',
      '+ 19 000 Ft/év üzemeltetés (tárhely, SSL, frissítés)',
      'Szerződésben rögzített határidő',
      'Ha nem tetszik az első terv, díjmentesen újratervezem',
    ],
  },
];

/**
 * /arak – detailed pricing page ("Árak" in the header).
 * Packages (cards + add-ons), a full comparison table, the two billing modes
 * explained, FAQ and contact. Own H1, title and description for searches like
 * "weboldal készítés ár".
 */
@Component({
  selector: 'app-pricing',
  imports: [PackagesSection, ComparisonSection, FaqSection, ContactSection, RevealDirective],
  template: `
    <div class="mx-auto flex max-w-page flex-col gap-4 px-gutter pt-16">
      <p class="m-0 text-sm font-semibold tracking-[0.08em] text-primary uppercase">Árak</p>
      <h1 class="m-0 text-[clamp(2.25rem,3.5vw,3.25rem)] font-bold">Weboldal készítés árak</h1>
      <p class="m-0 max-w-[640px] text-[19px] text-muted">
        Három csomag, fix áron. Fizethetsz havonta 0 Ft induló díjjal, vagy egyszerre – 24 hónap után az oldal végleg a tiéd.
      </p>
    </div>
    <app-packages />
    <app-comparison />

    <section class="bg-soft">
      <div class="mx-auto flex max-w-page flex-col gap-8 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">Havidíj vagy egyszeri díj?</h2>
        <div class="grid gap-6 md:grid-cols-2">
          @for (m of billingModes; track m.title; let i = $index) {
            <article [appReveal]="i ? 'right' : 'left'" class="flex flex-col gap-4 rounded-card border border-line bg-surface p-8">
              <h3 class="m-0 text-2xl">{{ m.title }}</h3>
              <p class="m-0 text-muted">{{ m.lead }}</p>
              <ul class="m-0 flex list-none flex-col gap-2.5 p-0 text-[15px]">
                @for (pt of m.points; track pt) {
                  <li class="flex items-start gap-2.5">
                    <span aria-hidden="true" class="font-bold text-berry">✓</span>
                    <span>{{ pt }}</span>
                  </li>
                }
              </ul>
            </article>
          }
        </div>
      </div>
    </section>

    <app-faq />
    <app-contact />
  `,
})
export class Pricing {
  protected readonly billingModes = BILLING_MODES;

  constructor() {
    inject(SeoService).set({
      title: 'Weboldal készítés árak 2026 – RocketWeb',
      description:
        'Weboldal készítés fix áron: Start 6 900 Ft/hó, Üzleti 11 900 Ft/hó, Pro 18 900 Ft/hó, 0 Ft induló díjjal – vagy egyszeri díjjal. Részletes összehasonlítás.',
      path: '/arak',
      jsonLd: [faqPageSchema(faq)],
    });
  }
}
