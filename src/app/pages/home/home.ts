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

/**
 * Home page = the sections in design order.
 *
 * Every section is in the static HTML, but below the hero its code only loads and starts when the
 * visitor gets close to it (incremental hydration). The phone has less to download and run at the
 * start, e.g. the forms library only comes for the contact form. "on immediate" is for the case
 * when the router opens the page without a page load.
 */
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
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-audience /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-packages detailsLink /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-works /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-process /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-about /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-testimonials /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-faq /> }
    @defer (on immediate; hydrate on viewport({ rootMargin: '600px' })) { <app-contact /> }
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
