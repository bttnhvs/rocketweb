import { Component, inject } from '@angular/core';
import { PageIntro } from '../../shared/page-intro';
import { ContactSection } from '../../sections/contact';
import { BookingSection } from '../../sections/booking';
import { SeoService } from '../../core/seo.service';

/** /kapcsolat – the header CTA lands here: contact form + online booking. */
@Component({
  selector: 'app-contact-page',
  imports: [PageIntro, ContactSection, BookingSection],
  template: `
    <app-page-intro
      eyebrow="Kapcsolat"
      title="Beszéljünk"
      intro="Írj üzenetet, vagy foglalj egy ingyenes online konzultációt a naptáramban."
    />
    <app-contact />
    <app-booking />
  `,
})
export class ContactPage {
  constructor() {
    inject(SeoService).set({
      title: 'Kapcsolat és időpontfoglalás – RocketWeb',
      description: 'Kérj ajánlatot az űrlapon, vagy foglalj ingyenes online konzultációt. Weboldal készítés kis- és középvállalkozásoknak.',
      path: '/kapcsolat',
    });
  }
}
