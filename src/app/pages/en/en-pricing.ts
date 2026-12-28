import { Component, inject } from '@angular/core';
import { RevealDirective } from '../../shared/reveal.directive';
import { PageIntro } from '../../shared/page-intro';
import { PackagesSection } from '../../sections/packages';
import { ComparisonSection } from '../../sections/comparison';
import { FaqSection } from '../../sections/faq';
import { ContactSection } from '../../sections/contact';
import { SeoService, faqPageSchema } from '../../core/seo.service';
import faqEn from '../../data/faq.en.json';

/** /en/pricing – English pair of /arak. */
@Component({
  selector: 'app-en-pricing',
  imports: [PageIntro, PackagesSection, ComparisonSection, FaqSection, ContactSection, RevealDirective],
  template: `
    <app-page-intro
      eyebrow="Pricing"
      title="Packages"
      intro="Three packages at a fixed price – pay monthly or once, with no hidden costs."
    />
    <div class="bg-soft"><app-packages lang="en" /></div>
    <app-comparison lang="en" />

    <section class="bg-soft">
      <div class="mx-auto flex max-w-page flex-col gap-8 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">Monthly or one-off?</h2>
        <div class="grid gap-6 md:grid-cols-2">
          @for (m of modes; track m.title; let i = $index) {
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

    <app-faq lang="en" />
    <app-contact lang="en" />
  `,
})
export class EnPricing {
  protected readonly modes = [
    {
      title: 'Monthly',
      lead: 'If you would rather not spend a larger amount at once.',
      points: [
        '0 Ft setup fee – you pay the first month after the handover',
        'Hosting, SSL, daily backups and a monthly change allowance are included',
        '12 months minimum, then you can cancel any month',
        'After 24 months the site is yours for good',
        'You can switch to a bigger package at any time',
      ],
    },
    {
      title: 'One-off',
      lead: 'If you want the site to be yours from day one.',
      points: [
        '50% deposit at the start, 50% at the handover',
        'The site and the domain are yours from day one',
        '+ 19 000 Ft a year for running it (hosting, SSL, updates)',
        'Deadline fixed in the contract',
        'If you don’t like the first design, I redesign it for free',
      ],
    },
  ];

  constructor() {
    inject(SeoService).set({
      title: 'Website prices for small businesses – RocketWeb',
      description: 'Three website packages at a fixed price, from HUF 6,900 a month with no setup fee, or pay once. Compare Start, Business and Pro in detail.',
      path: '/en/pricing',
      lang: 'en',
      alternates: { hu: '/arak', en: '/en/pricing' },
      jsonLd: [faqPageSchema(faqEn)],
    });
  }
}
