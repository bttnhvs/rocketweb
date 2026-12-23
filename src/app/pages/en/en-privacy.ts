import { Component, inject } from '@angular/core';
import { PageIntro } from '../../shared/page-intro';
import { SeoService } from '../../core/seo.service';
import { SITE } from '../../core/site';

/**
 * /en/privacy – English translation of /adatkezeles (GDPR privacy notice).
 * DRAFT like the Hungarian original: fill in every [BRACKET] and have it checked.
 * The Hungarian version prevails; keep the two in sync.
 */
@Component({
  selector: 'app-en-privacy',
  imports: [PageIntro],
  template: `
    <app-page-intro eyebrow="Legal information" title="Privacy notice" narrow />
    <div class="bg-soft">
      <article class="legal mx-auto flex max-w-[780px] flex-col gap-4 px-gutter py-section">
        <p class="text-sm text-subtle">Effective from: [DÁTUM]</p>

        <h2>1. Data controller</h2>
        <p>
          {{ site.owner }}, sole proprietor ({{ site.name }})<br />
          Registered address: [SZÉKHELY CÍME]<br />
          Registration number: [EV NYILVÁNTARTÁSI SZÁM] · Tax number: [ADÓSZÁM]<br />
          E-mail: {{ site.email }} · Phone: {{ site.phoneDisplay }}
        </p>

        <h2>2. What data do I process, and why?</h2>
        <h3>Contact form</h3>
        <ul>
          <li><strong>Data:</strong> name, e-mail address, phone number (if you give it), the content of your message.</li>
          <li><strong>Purpose:</strong> replying to your enquiry, making an offer.</li>
          <li><strong>Legal basis:</strong> your consent (GDPR Art. 6(1)(a)), given with the form's checkbox.</li>
          <li>
            <strong>How:</strong> the website does not store the message: it forwards it as a single e-mail to my mailbox
            (Amazon Web Services, EU region). No personal data goes into the system logs.
          </li>
          <li><strong>Retention:</strong> [e.g. 1 year after the enquiry is closed], or until you withdraw your consent.</li>
        </ul>
        <h3>Booking</h3>
        <ul>
          <li><strong>Data:</strong> name, e-mail address, the chosen time slot, optionally a note.</li>
          <li><strong>Purpose:</strong> arranging the free consultation.</li>
          <li><strong>Legal basis:</strong> your consent (GDPR Art. 6(1)(a)), given with the booking form's checkbox.</li>
          <li>
            <strong>How:</strong> the server puts the booking into my Google Calendar, and Google sends an invitation to your e-mail
            address. I receive your note by e-mail. Your browser does not connect to Google Calendar.
          </li>
          <li><strong>Retention:</strong> [e.g. 1 year after the consultation], or until you withdraw your consent.</li>
        </ul>
        <h3>Contracts and invoicing</h3>
        <p>
          If you place an order, I process the data needed to perform the contract (GDPR Art. 6(1)(b)), and I keep invoicing
          data for 8 years under the Hungarian Accounting Act (GDPR Art. 6(1)(c)).
        </p>

        <h2>3. Data processors</h2>
        <ul>
          <li>
            <strong>Amazon Web Services EMEA SARL</strong> – hosting (S3, CloudFront), forwarding form messages as e-mail and
            processing bookings (Lambda, SES), in the EU region (Stockholm). [CÍM – see aws.amazon.com/privacy]
          </li>
          <li><strong>Google</strong> (Gmail) – my mailbox, where form messages and booking notices arrive. [See policies.google.com/privacy]</li>
          <li><strong>Google</strong> (Google Calendar) – the booked slots, the invitation and the online call (Google Meet). [See policies.google.com/privacy]</li>
          <li><strong>Google</strong> – loading the fonts (Google Fonts); your IP address is sent to Google in the process. [See policies.google.com/privacy]</li>
        </ul>
        <p>For providers based in the USA, the transfer is based on [the EU–US Data Privacy Framework / standard contractual clauses].</p>

        <h2>4. Cookies</h2>
        <p>
          The site does not use tracking or advertising cookies. Only your chosen theme (light/dark) is stored in
          your browser (localStorage), so it does not ask for cookie consent either.
        </p>

        <h2>5. Your rights</h2>
        <ul>
          <li>access to your data (GDPR Art. 15),</li>
          <li>rectification (Art. 16) and erasure (Art. 17),</li>
          <li>restriction of processing (Art. 18), data portability (Art. 20), objection (Art. 21),</li>
          <li>withdrawing your consent at any time – this does not affect the lawfulness of earlier processing.</li>
        </ul>
        <p>Send your request to {{ site.email }}; I will reply within one month.</p>

        <h2>6. Remedies</h2>
        <p>
          You can lodge a complaint with the Hungarian National Authority for Data Protection and Freedom of Information (NAIH,
          naih.hu), or go to court. Please contact me first, so we can sort it out.
        </p>
        <p class="text-sm text-subtle">This is a translation; the Hungarian version (Adatkezelési tájékoztató) prevails.</p>
      </article>
    </div>
  `,
})
export class EnPrivacy {
  protected readonly site = SITE;

  constructor() {
    inject(SeoService).set({
      title: 'Privacy notice – RocketWeb',
      description: 'What data RocketWeb processes, why and for how long, and what your rights are.',
      path: '/en/privacy',
    });
  }
}
