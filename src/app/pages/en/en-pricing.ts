import { Component, inject } from '@angular/core';
import { RevealDirective } from '../../shared/reveal.directive';
import { PageIntro } from '../../shared/page-intro';
import { PackagesSection } from '../../sections/packages';
import { ComparisonSection } from '../../sections/comparison';
import { FaqSection } from '../../sections/faq';
import { ContactSection } from '../../sections/contact';
import { SeoService } from '../../core/seo.service';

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

    <section class="mx-auto flex max-w-page flex-col gap-8 px-gutter py-section">
      <h2 appReveal class="m-0 text-4xl">Monthly or one-off?</h2>
      <div class="grid gap-6 md:grid-cols-2">
        @for (m of modes; track m.title; let i = $index) {
          <article [appReveal]="i ? 'right' : 'left'" class="flex flex-col gap-3 rounded-card border border-line bg-surface p-8">
            <h3 class="m-0 text-2xl">{{ m.title }}</h3>
            <p class="m-0 text-muted">{{ m.text }}</p>
          </article>
        }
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
      text: 'Start with no setup fee. Hosting, SSL, backups and a small monthly change allowance are included, and after 24 months the site is yours for good.',
    },
    {
      title: 'One-off',
      text: 'Pay once and the site is yours from day one. Hosting, SSL and updates are then 19 000 Ft a year.',
    },
  ];

  constructor() {
    inject(SeoService).set({
      title: 'Website prices for small businesses – RocketWeb',
      description: 'Three website packages at a fixed price: Start, Business and Pro. Pay monthly with no setup fee, or once.',
      path: '/en/pricing',
      lang: 'en',
      alternates: { hu: '/arak', en: '/en/pricing' },
    });
  }
}
