import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { FormField, email, form, required, submit, validate } from '@angular/forms/signals';
import { RevealDirective } from '../shared/reveal.directive';
import { SITE } from '../core/site';
import { SocialLinks } from '../shared/social-links';

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

/** Values must match PACKAGES in server/contact.ts; only the labels are translated. */
const PACKAGE_OPTIONS = {
  hu: [
    { value: 'unsure', label: 'Még nem tudom' },
    { value: 'start', label: 'Start' },
    { value: 'uzleti', label: 'Üzleti' },
    { value: 'pro', label: 'Pro' },
  ],
  en: [
    { value: 'unsure', label: 'Not sure yet' },
    { value: 'start', label: 'Start' },
    { value: 'uzleti', label: 'Business' },
    { value: 'pro', label: 'Pro' },
  ],
};

/** All visible texts per language. Validation messages are keyed by the Hungarian schema message. */
const TEXT = {
  hu: {
    id: 'kapcsolat',
    eyebrow: 'Kapcsolat',
    title: 'Kezdjük el',
    titleAccent: 'együtt!',
    intro: 'Írd meg pár mondatban, mivel foglalkozol, és milyen weboldalt szeretnél. Hamarosan válaszolok, és küldök egy ingyenes árajánlatot.',
    booking: 'Vagy foglalj időpontot a naptáramban →',
    bookingHref: '/kapcsolat#idopont',
    sentTitle: 'Köszönöm, megkaptam az üzeneted!',
    sentText: 'Hamarosan jelentkezem a megadott elérhetőségeden.',
    honeypot: 'Ezt hagyd üresen:',
    name: 'Név',
    namePh: 'Kovács Anna',
    email: 'E-mail',
    emailPh: 'anna@pelda.hu',
    phone: 'Telefon',
    optional: '(nem kötelező)',
    package: 'Melyik csomag érdekel?',
    message: 'Miben segíthetek?',
    messagePh: 'Szeretnék egy weboldalt a vállalkozásomnak. Kérek visszahívást.',
    consentBefore: 'Elolvastam az',
    consentLink: 'adatkezelési tájékoztatót',
    consentHref: '/adatkezeles',
    consentAfter: ', és hozzájárulok, hogy a megadott adataimat a kapcsolatfelvétel céljából kezeld.',
    error: 'Nem sikerült elküldeni. Próbáld újra, vagy írj közvetlenül:',
    sending: 'Küldés…',
    submit: 'Ajánlatot kérek →',
    errors: {} as Record<string, string>,
  },
  en: {
    id: 'contact',
    eyebrow: 'Contact',
    title: "Let's start",
    titleAccent: 'together!',
    intro: 'Tell me in a few sentences what you do and what kind of website you would like. I will reply soon with a free quote.',
    booking: 'Or book a time in my calendar →',
    bookingHref: '/en/contact#booking',
    sentTitle: 'Thank you, I got your message!',
    sentText: 'I will get back to you soon at the contact details you gave.',
    honeypot: 'Leave this empty:',
    name: 'Name',
    namePh: 'Anna Smith',
    email: 'Email',
    emailPh: 'anna@example.com',
    phone: 'Phone',
    optional: '(optional)',
    package: 'Which package are you interested in?',
    message: 'How can I help?',
    messagePh: 'I would like a website for my business. Please call me back.',
    consentBefore: 'I have read the',
    consentLink: 'privacy notice',
    consentHref: '/en/privacy',
    consentAfter: ' and agree that you handle my data to reply to my enquiry.',
    error: 'Sending failed. Please try again or write to me directly:',
    sending: 'Sending…',
    submit: 'Ask for a quote →',
    errors: {
      'Add meg a neved.': 'Please enter your name.',
      'Add meg az e-mail-címed.': 'Please enter your email address.',
      'Ez nem tűnik érvényes e-mail-címnek.': 'This does not look like a valid email address.',
      'Ez nem tűnik telefonszámnak.': 'This does not look like a phone number.',
      'Írd meg röviden, miben segíthetek.': 'Please tell me briefly how I can help.',
      'A küldéshez fogadd el az adatkezelési tájékoztatót.': 'Please accept the privacy notice to send the form.',
    } as Record<string, string>,
  },
};

/**
 * Contact – a dark "space" card (same look in both themes, like the featured
 * package) with the intro on the left and a light form card on the right.
 *
 * Sending: a JSON POST to /api/contact (same origin, so no CORS). On AWS, CloudFront
 * forwards it to API Gateway → Lambda (server/contact.ts) → one e-mail via SES; the
 * message is not stored. In `ng serve` proxy.conf.json forwards /api to the live site.
 * Spam: the "botField" honeypot (humans never see or fill it) + API throttling.
 *
 * Validation: Signal Forms – the model is one signal, rules live in the schema.
 * The server checks the same rules again: the browser can always be bypassed.
 * Booking lives on /kapcsolat (BookingSection); here only a link to it.
 */
@Component({
  selector: 'app-contact',
  imports: [RevealDirective, FormField, SocialLinks],
  template: `
    <section [id]="tx().id" class="bg-soft">
      <div class="mx-auto max-w-page px-gutter py-12 md:py-16">
        <div appReveal class="contact-card space-dots relative grid gap-10 overflow-hidden rounded-[20px] p-7 sm:p-10 md:grid-cols-[1fr_1.35fr] md:gap-12 lg:p-12">
          <!-- Decorations (purely visual) -->
          <span aria-hidden="true" class="deco deco-moon"></span>
          <span aria-hidden="true" class="deco deco-moon-small"></span>
          <span aria-hidden="true" class="deco deco-dot"></span>
          <span aria-hidden="true" class="deco deco-bracket"></span>

          <!-- Intro -->
          <div class="relative flex flex-col gap-5">
            <p class="m-0 flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-[#f472b6] uppercase">
              <span aria-hidden="true" class="h-1 w-8 rounded-full bg-[#f472b6]"></span>
              {{ tx().eyebrow }}
            </p>
            <h2 class="m-0 text-[clamp(2rem,3vw,2.6rem)] leading-tight text-white">
              {{ tx().title }} <span class="block text-[#3fd0c4]">{{ tx().titleAccent }}</span>
            </h2>
            <p class="m-0 text-[#c5dadf]">{{ tx().intro }}</p>
            <ul class="m-0 flex list-none flex-col gap-3 p-0">
              <li>
                <a [href]="'mailto:' + site.email" class="flex items-center gap-3 font-semibold text-white no-underline hover:text-[#3fd0c4]">
                  <span aria-hidden="true" class="grid size-9 place-items-center rounded-lg bg-white/10 text-[#f472b6]">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></svg>
                  </span>
                  {{ site.email }}
                </a>
              </li>
              <li>
                <a [href]="'tel:' + site.phone" class="flex items-center gap-3 font-semibold text-white no-underline hover:text-[#3fd0c4]">
                  <span aria-hidden="true" class="grid size-9 place-items-center rounded-lg bg-white/10 text-[#3fd0c4]">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></svg>
                  </span>
                  {{ site.phoneDisplay }}
                </a>
              </li>
            </ul>
            <app-social-links tone="dark" [lang]="lang()" />
            <a [href]="tx().bookingHref" class="flex items-center gap-3 self-start font-semibold text-[#3fd0c4]">
              <!-- Same tile as above, but opaque: this one sits on the planet. -->
              <span aria-hidden="true" class="grid size-9 shrink-0 place-items-center rounded-lg bg-[#232f37]">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
              </span>
              <span>{{ tx().booking }}</span>
            </a>
          </div>

          <!-- Form card: always light, also in dark theme (fixed colours, like the dark card around it). -->
          <div class="form-card relative rounded-[14px] p-6 sm:p-7">
            @if (status() === 'sent') {
              <div role="status" class="flex min-h-[300px] flex-col justify-center gap-2 text-center">
                <p class="m-0 font-display text-2xl font-semibold">{{ tx().sentTitle }}</p>
                <p class="m-0 text-[#3d5a63]">{{ tx().sentText }}</p>
              </div>
            } @else {
              <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4">
                <p class="hidden">
                  <label>{{ tx().honeypot }} <input #botField tabindex="-1" autocomplete="off" /></label>
                </p>
                <!-- Placeholders are examples only; the labels stay visible. -->
                <div class="grid gap-4 sm:grid-cols-2">
                  <div class="field">
                    <label for="cf-name">{{ tx().name }}</label>
                    <input id="cf-name" autocomplete="name" [placeholder]="tx().namePh" [formField]="contactForm.name"
                           [attr.aria-invalid]="showError(contactForm.name)" aria-describedby="cf-name-err" />
                    <span id="cf-name-err" class="err">{{ errorText(contactForm.name) }}</span>
                  </div>
                  <div class="field">
                    <label for="cf-email">{{ tx().email }}</label>
                    <input id="cf-email" type="email" autocomplete="email" [placeholder]="tx().emailPh" [formField]="contactForm.email"
                           [attr.aria-invalid]="showError(contactForm.email)" aria-describedby="cf-email-err" />
                    <span id="cf-email-err" class="err">{{ errorText(contactForm.email) }}</span>
                  </div>
                  <div class="field">
                    <label for="cf-phone">{{ tx().phone }} <span class="hint">{{ tx().optional }}</span></label>
                    <input id="cf-phone" type="tel" autocomplete="tel" placeholder="+36 30 123 4567" [formField]="contactForm.phone"
                           [attr.aria-invalid]="showError(contactForm.phone)" aria-describedby="cf-phone-err" />
                    <span id="cf-phone-err" class="err">{{ errorText(contactForm.phone) }}</span>
                  </div>
                  <div class="field">
                    <label for="cf-package">{{ tx().package }}</label>
                    <select id="cf-package" [formField]="contactForm.package">
                      @for (o of packageOptions(); track o.value) {
                        <option [value]="o.value">{{ o.label }}</option>
                      }
                    </select>
                  </div>
                </div>

                <div class="field">
                  <label for="cf-message">{{ tx().message }}</label>
                  <textarea id="cf-message" rows="3" [placeholder]="tx().messagePh" [formField]="contactForm.message"
                            [attr.aria-invalid]="showError(contactForm.message)" aria-describedby="cf-message-err"
                            class="field-sizing-content min-h-[5.5rem] max-h-64"></textarea>
                  <span id="cf-message-err" class="err">{{ errorText(contactForm.message) }}</span>
                </div>

                <div class="flex flex-col gap-1">
                  <label class="flex items-start gap-3 text-[13px] text-[#3d5a63]">
                    <input type="checkbox" [formField]="contactForm.consent"
                           [attr.aria-invalid]="showError(contactForm.consent)" aria-describedby="cf-consent-err"
                           class="mt-0.5 size-[18px] shrink-0 accent-[#0e7490]" />
                    <span>
                      {{ tx().consentBefore }} <a [href]="tx().consentHref" class="font-semibold text-[#0e7490] underline underline-offset-2">{{ tx().consentLink }}</a>{{ tx().consentAfter }}
                    </span>
                  </label>
                  <span id="cf-consent-err" class="err">{{ errorText(contactForm.consent) }}</span>
                </div>

                @if (status() === 'error') {
                  <p role="alert" class="m-0 text-sm text-[#9d174d]">
                    {{ tx().error }} {{ site.email }}
                  </p>
                }

                <button type="submit" [disabled]="status() === 'sending'" class="submit-btn rounded-full px-6 py-3.5 font-semibold disabled:opacity-60">
                  {{ status() === 'sending' ? tx().sending : tx().submit }}
                </button>
              </form>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    /* Fixed colours on purpose: the card is dark and the form light in both themes. */
    .contact-card {
      background-color: #0a1822;
      --dots-size: 520px 380px;
    }
    .deco { position: absolute; pointer-events: none; }
    /* A few soft accents: a big light-teal sphere bottom left, a smaller blush one top right,
       a teal dot and a light-teal corner. Low opacity, so they stay in the background. */
    .deco-moon { left: -80px; bottom: -100px; width: 240px; height: 240px; border-radius: 50%; background: #7fd6df; opacity: 0.5; }
    .deco-moon-small { top: -50px; right: 8%; width: 110px; height: 110px; border-radius: 50%; background: #f4b6cc; opacity: 0.75; }
    .deco-dot { left: 30%; bottom: 36px; width: 10px; height: 10px; border-radius: 50%; background: #3fd0c4; }
    .deco-bracket { right: 22px; bottom: 0; width: 40px; height: 52px; border-top: 3px solid #7fd6df; border-left: 3px solid #7fd6df; opacity: 0.7; }

    .form-card { background: #ffffff; color: #0b2a33; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-size: 13px; font-weight: 700; color: #0b4f66; }
    .hint { font-weight: 400; color: #9d174d; }
    .field input, .field select, .field textarea {
      width: 100%;
      border: 1px solid #d6e6e9;
      border-radius: 10px;
      background: #f1f6f8;
      color: #0b2a33;
      padding: 10px 14px;
      font: inherit;
      font-size: 16px; /* below 16px iPhones zoom in on focus */
    }
    .field input::placeholder, .field textarea::placeholder { color: #7d959c; }
    .field input:focus-visible, .field select:focus-visible, .field textarea:focus-visible {
      outline: 3px solid #3fd0c4;
      outline-offset: 1px;
      background: #ffffff;
    }
    .field [aria-invalid='true'] { border-color: #9d174d; }
    .err { font-size: 13px; color: #9d174d; }
    .err:empty { display: none; }
    .submit-btn {
      color: #ffffff;
      background-color: #0e7490;
      transition: background-color 0.2s ease, translate 0.2s ease;
    }
    .submit-btn:hover:not(:disabled) { background-color: #0b5f76; }
  `,
})
export class ContactSection {
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly tx = computed(() => TEXT[this.lang()]);
  protected readonly packageOptions = computed(() => PACKAGE_OPTIONS[this.lang()]);
  protected readonly site = SITE;

  private readonly botField = viewChild<ElementRef<HTMLInputElement>>('botField');
  protected readonly status = signal<SendStatus>('idle');
  private readonly submitted = signal(false);

  protected readonly model = signal({ name: '', email: '', phone: '', package: 'unsure', message: '', consent: false });
  protected readonly contactForm = form(this.model, (p) => {
    required(p.name, { message: 'Add meg a neved.' });
    required(p.email, { message: 'Add meg az e-mail-címed.' });
    email(p.email, { message: 'Ez nem tűnik érvényes e-mail-címnek.' });
    // Optional – only checked when filled in (same rule as server/contact.ts).
    validate(p.phone, ({ value }) =>
      !value().trim() || /^\+?[\d\s()\/-]{6,30}$/.test(value().trim())
        ? undefined
        : { kind: 'phone', message: 'Ez nem tűnik telefonszámnak.' },
    );
    required(p.message, { message: 'Írd meg röviden, miben segíthetek.' });
    validate(p.consent, ({ value }) =>
      value() ? undefined : { kind: 'consent', message: 'A küldéshez fogadd el az adatkezelési tájékoztatót.' },
    );
  });

  /** Show an error only after the field was touched or the form submitted. */
  protected showError(field: typeof this.contactForm.name | typeof this.contactForm.consent): boolean {
    const state = field();
    return state.invalid() && (state.touched() || this.submitted());
  }

  protected errorText(field: typeof this.contactForm.name | typeof this.contactForm.consent): string {
    if (!this.showError(field)) return '';
    const message = field().errors()[0]?.message ?? '';
    return this.tx().errors[message] ?? message;
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.submitted.set(true);

    await submit(this.contactForm, async () => {
      this.status.set('sending');
      const { name, email, phone, package: pkg, message, consent } = this.model();
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            phone,
            package: pkg,
            message,
            consent,
            // Humans never fill this; the server drops submissions where it has a value.
            botField: this.botField()?.nativeElement.value ?? '',
          }),
        });
        this.status.set(response.ok ? 'sent' : 'error');
      } catch {
        this.status.set('error');
      }
      return undefined;
    });
  }
}
