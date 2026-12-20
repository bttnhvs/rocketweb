import { Component, inject } from '@angular/core';
import { Hero } from '../../sections/hero';
import { AudienceSection } from '../../sections/audience';
import { PackagesSection } from '../../sections/packages';
import { WorksSection } from '../../sections/works';
import { ProcessSection } from '../../sections/process';
import { AboutSection } from '../../sections/about';
import { TestimonialsSection } from '../../sections/testimonials';
import { FaqSection } from '../../sections/faq';
import { ContactSection } from '../../sections/contact';
import { SeoService, faqPageSchema, professionalServiceSchema } from '../../core/seo.service';
import faq from '../../data/faq.json';

/** Home page = the sections in design order. */
@Component({
  selector: 'app-home',
  imports: [
    Hero,
    AudienceSection,
    PackagesSection,
    WorksSection,
    ProcessSection,
    AboutSection,
    TestimonialsSection,
    FaqSection,
    ContactSection,
  ],
  template: `
    <app-hero />
    <app-audience />
    <app-packages detailsLink />
    <app-works />
    <app-process />
    <app-about />
    <app-testimonials />
    <app-faq />
    <app-contact />
  `,
})
export class Home {
  constructor() {
    inject(SeoService).set({
      title: 'Weboldal készítés Budapest – RocketWeb',
      description:
        'Gyors, mobilbarát weboldal kis- és középvállalkozásoknak Budapesten. Fix ár, 0 Ft induló díj, két hét alatt élesben.',
      path: '/',
      alternates: { hu: '/', en: '/en' },
      jsonLd: [professionalServiceSchema(), faqPageSchema(faq)],
    });
  }
}
