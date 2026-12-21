import { Component, inject } from '@angular/core';
import { PageIntro } from '../../shared/page-intro';
import { BookingSection } from '../../sections/booking';
import { SeoService } from '../../core/seo.service';
import { ContactSection } from '../../sections/contact';

/** /en/contact – English pair of /kapcsolat: contact details + online booking. */
@Component({
  selector: 'app-en-contact-page',
  imports: [PageIntro, ContactSection, BookingSection],
  template: `
    <app-page-intro eyebrow="Contact" title="Let's talk" intro="Send me a message, or book a free online consultation in my calendar." />
    <app-contact lang="en" />
    <app-booking lang="en" />
  `,
})
export class EnContactPage {
  constructor() {
    inject(SeoService).set({
      title: 'Contact and booking – RocketWeb',
      description: 'Ask for a quote or book a free online consultation. Websites for small businesses in Budapest.',
      path: '/en/contact',
    });
  }
}
