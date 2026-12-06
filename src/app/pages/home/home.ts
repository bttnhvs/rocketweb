import { Component, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Hero } from '../../sections/hero';
import { AudienceSection } from '../../sections/audience';
import { PackagesSection } from '../../sections/packages';
import { WorksSection } from '../../sections/works';
import { ProcessSection } from '../../sections/process';
import { AboutSection } from '../../sections/about';
import { TestimonialsSection } from '../../sections/testimonials';
import { FaqSection } from '../../sections/faq';
import { ContactSection } from '../../sections/contact';

/**
 * Home page = the sections in design order.
 * TODO (SEO step): move title/meta into a reusable SeoService
 * (canonical, Open Graph, hreflang, ProfessionalService JSON-LD).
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
    <app-audience />
    <app-packages />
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
    inject(Title).setTitle('Weboldal készítés Budapest – RocketWeb');
    inject(Meta).updateTag({
      name: 'description',
      content: 'Gyors, mobilbarát weboldal kis- és középvállalkozásoknak Budapesten. Fix ár, két hét alatt élesben.',
    });
  }
}
