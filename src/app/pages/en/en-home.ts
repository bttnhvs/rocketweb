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
 */
@Component({
  selector: 'app-en-home',
  imports: [Hero, AudienceSection, PackagesSection, WorksSection, ProcessSection, AboutSection, FaqSection, ContactSection],
  template: `
    <app-hero lang="en" />
    <app-audience lang="en" />
    <app-packages lang="en" detailsLink />
    <app-works lang="en" />
    <app-process lang="en" />
    <app-about lang="en" />
    <app-faq lang="en" />
    <app-contact lang="en" />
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
      jsonLd: [professionalServiceSchema(), faqPageSchema(faqEn)],
    });
  }
}
