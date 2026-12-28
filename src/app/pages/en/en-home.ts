import { Hero } from '../../sections/hero';
import { Component, inject } from '@angular/core';
import { SeoService, faqPageSchema, professionalServiceSchema } from '../../core/seo.service';
import { PackagesSection } from '../../sections/packages';
import { AudienceSection } from '../../sections/audience';
import { WorksSection } from '../../sections/works';
import { ProcessSection } from '../../sections/process';
import { AboutSection } from '../../sections/about';
import { FaqSection } from '../../sections/faq';
import { ContactSection } from '../../sections/contact';
import faqEn from '../../data/faq.en.json';

/**
 * /en – English landing page (plus /en/pricing, /en/work, /en/about; hreflang pairs).
 * Chosen over Angular i18n: the audience is mainly Hungarian, an English
 * overview is enough for international clients and recruiters, and it keeps
 * one build. Prices stay in HUF (the business is Hungarian).
 *
 * Below the hero the code of a section loads when it gets close to the screen, see pages/home/home.ts.
 */
@Component({
  selector: 'app-en-home',
  imports: [Hero, AudienceSection, PackagesSection, WorksSection, ProcessSection, AboutSection, FaqSection, ContactSection],
  template: `
    <app-hero lang="en" />
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-audience lang="en" /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-packages lang="en" detailsLink /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-works lang="en" /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-process lang="en" /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-about lang="en" /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-faq lang="en" /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-contact lang="en" /> }
  `,
})
export class EnHome {
  constructor() {
    inject(SeoService).set({
      title: 'Web design for small businesses in Budapest – RocketWeb',
      description:
        'Fast, mobile-friendly websites for small businesses, built by a developer with a UK design degree. Fixed price, live in two weeks.',
      path: '/en',
      lang: 'en',
      alternates: { hu: '/', en: '/en' },
      jsonLd: [professionalServiceSchema('en'), faqPageSchema(faqEn)],
    });
  }
}
