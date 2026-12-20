import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { FormField, email, form, required, submit, validate } from '@angular/forms/signals';
import { RevealDirective } from '../shared/reveal.directive';
import { ConsentService } from '../core/consent.service';
import { SITE } from '../core/site';
import { SocialLinks } from '../shared/social-links';

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Contact – own AWS endpoint + Cal.com. No secrets in the repo.
 *
 * Sending: a JSON POST to /api/contact (same origin, so no CORS). On AWS, CloudFront
 * forwards it to API Gateway → Lambda (server/contact.ts) → one e-mail via SES; the
 * message is not stored. In `ng serve` proxy.conf.json forwards /api to the live site.
 * Spam: the "botField" honeypot (humans never see or fill it) + API throttling.
 *
 * Validation: Signal Forms – the model is one signal, rules live in the schema.
 * The server checks the same rules again: the browser can always be bypassed.
 * Cal.com: an iframe that loads only after third-party consent (ConsentService).
 */
@Component({
  selector: 'app-contact',
  imports: [RevealDirective, FormField, SocialLinks],
  template: `
    <section id="kapcsolat" class="border-t border-line bg-soft">
      <div class="mx-auto grid max-w-page gap-12 px-gutter py-section md:grid-cols-2">
        <div appReveal="left" class="flex flex-col gap-3">
          <h2 class="m-0 text-4xl">Beszéljünk a weboldaladról</h2>
          <!-- Intro + LinkedIn / WhatsApp in one row, so the form still fits a laptop screen. -->
          <div class="flex items-center gap-4">
            <p class="m-0 flex-1 text-muted">
              Írj üzenetet, vagy foglalj egy ingyenes online konzultációt. Egy munkanapon belül válaszolok.
              Vagy hívj: <a [href]="'tel:' + site.phone" class="font-semibold text-text">{{ site.phoneDisplay }}</a>
            </p>
            <app-social-links />
          </div>

          @if (status() === 'sent') {
            <div role="status" class="rounded-card border border-primary/30 bg-surface p-6">
              <p class="m-0 font-display text-xl font-semibold">Köszönöm, megkaptam az üzeneted!</p>
              <p class="m-0 mt-2 text-muted">Egy munkanapon belül válaszolok a megadott e-mail-címre.</p>
            </div>
          } @else {
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-3">
              <p class="hidden">
                <label>Ezt hagyd üresen: <input #botField tabindex="-1" autocomplete="off" /></label>
              </p>
              <!-- Name, e-mail, phone in two columns from sm up: keeps the form short on laptop screens.
                   Placeholders are examples only (the labels stay visible, so they are not the only hint). -->
              <div class="grid gap-3 sm:grid-cols-2">
                <div class="flex flex-col gap-1">
                  <label for="cf-name" class="font-semibold">Neved</label>
                  <input id="cf-name" autocomplete="name" placeholder="pl. Kovács Anna" [formField]="contactForm.name"
                         [attr.aria-invalid]="showError(contactForm.name)" aria-describedby="cf-name-err"
                         class="rounded-[10px] border border-line-strong bg-surface px-4 py-2.5 placeholder:text-subtle/80" />
                  <span id="cf-name-err" class="text-sm text-berry empty:hidden">{{ errorText(contactForm.name) }}</span>
                </div>

                <div class="flex flex-col gap-1">
                  <label for="cf-email" class="font-semibold">E-mail-címed</label>
                  <input id="cf-email" type="email" autocomplete="email" placeholder="pl. anna@example.com" [formField]="contactForm.email"
                         [attr.aria-invalid]="showError(contactForm.email)" aria-describedby="cf-email-err"
                         class="rounded-[10px] border border-line-strong bg-surface px-4 py-2.5 placeholder:text-subtle/80" />
                  <span id="cf-email-err" class="text-sm text-berry empty:hidden">{{ errorText(contactForm.email) }}</span>
                </div>

                <div class="flex flex-col gap-1">
                  <label for="cf-phone" class="font-semibold">Telefon <span class="font-normal text-subtle">(nem kötelező)</span></label>
                  <input id="cf-phone" type="tel" autocomplete="tel" placeholder="pl. +36 30 123 4567" [formField]="contactForm.phone"
                         [attr.aria-invalid]="showError(contactForm.phone)" aria-describedby="cf-phone-err"
                         class="rounded-[10px] border border-line-strong bg-surface px-4 py-2.5 placeholder:text-subtle/80" />
                  <span id="cf-phone-err" class="text-sm text-berry empty:hidden">{{ errorText(contactForm.phone) }}</span>
                </div>
              </div>

              <div class="flex flex-col gap-1">
                <label for="cf-message" class="font-semibold">Miben segíthetek?</label>
                <textarea id="cf-message" rows="2" placeholder="pl. Fodrászszalonomnak szeretnék egy oldalt online időpontfoglalással. Kérek visszahívást." [formField]="contactForm.message"
                          [attr.aria-invalid]="showError(contactForm.message)" aria-describedby="cf-message-err"
                          class="rounded-[10px] border border-line-strong bg-surface px-4 py-2.5 placeholder:text-subtle/80 field-sizing-content min-h-[4.75rem] max-h-64"></textarea>
                <span id="cf-message-err" class="text-sm text-berry empty:hidden">{{ errorText(contactForm.message) }}</span>
              </div>

              <div class="flex flex-col gap-1">
                <label class="flex items-start gap-3 text-sm">
                  <input type="checkbox" [formField]="contactForm.consent"
                         [attr.aria-invalid]="showError(contactForm.consent)" aria-describedby="cf-consent-err"
                         class="mt-1 size-5 shrink-0 accent-primary" />
                  <span>
                    Elolvastam az <a href="/adatkezeles" class="text-primary">adatkezelési tájékoztatót</a>, és hozzájárulok,
                    hogy a megadott adataimat a kapcsolatfelvétel céljából kezeld.
                  </span>
                </label>
                <span id="cf-consent-err" class="text-sm text-berry empty:hidden">{{ errorText(contactForm.consent) }}</span>
              </div>

              @if (status() === 'error') {
                <p role="alert" class="m-0 text-berry">
                  Nem sikerült elküldeni. Próbáld újra, vagy írj közvetlenül: {{ site.email }}
                </p>
              }

              <button type="submit" [disabled]="status() === 'sending'"
                      class="self-start rounded-full btn-primary px-6 py-3 font-semibold disabled:opacity-60">
                {{ status() === 'sending' ? 'Küldés…' : 'Üzenet küldése' }}
              </button>
            </form>
          }
        </div>

        <div appReveal="right" class="min-h-[460px] overflow-hidden rounded-card border border-line bg-surface">
          @if (!site.calLink) {
            <div class="flex h-full min-h-[460px] flex-col items-center justify-center gap-3 p-8 text-center">
              <p class="m-0 font-display text-xl font-semibold">Online időpontfoglalás hamarosan</p>
              <p class="m-0 max-w-[340px] text-muted">Addig írj üzenetet az űrlapon, és egyeztetünk egy időpontot.</p>
            </div>
          } @else if (consent.thirdPartyAllowed()) {
            <iframe [src]="calUrl()" title="Időpontfoglalás (Cal.com)" loading="lazy" class="block h-[620px] w-full border-0"></iframe>
          } @else {
            <div class="flex h-full min-h-[460px] flex-col items-center justify-center gap-4 p-8 text-center">
              <p class="m-0 font-display text-xl font-semibold">Foglalj ingyenes konzultációt</p>
              <p class="m-0 max-w-[360px] text-sm text-muted">
                Az időpontfoglaló a Cal.com szolgáltatása, és sütiket használ. Csak akkor töltöm be, ha hozzájárulsz.
              </p>
              <button type="button" (click)="consent.accept()"
                      class="rounded-full btn-primary px-6 py-3.5 font-semibold">
                Időpontfoglaló betöltése
              </button>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class ContactSection {
  protected readonly site = SITE;
  protected readonly consent = inject(ConsentService);
  private readonly sanitizer = inject(DomSanitizer);

  private readonly botField = viewChild<ElementRef<HTMLInputElement>>('botField');
  protected readonly status = signal<SendStatus>('idle');
  private readonly submitted = signal(false);

  protected readonly model = signal({ name: '', email: '', phone: '', message: '', consent: false });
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

  /** The booking URL is a constant from site.ts, so trusting it is safe. */
  protected readonly calUrl = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(`https://cal.com/${SITE.calLink}?embed=true&theme=auto`),
  );

  /** Show an error only after the field was touched or the form submitted. */
  protected showError(field: typeof this.contactForm.name | typeof this.contactForm.consent): boolean {
    const state = field();
    return state.invalid() && (state.touched() || this.submitted());
  }

  protected errorText(field: typeof this.contactForm.name | typeof this.contactForm.consent): string {
    return this.showError(field) ? (field().errors()[0]?.message ?? '') : '';
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.submitted.set(true);

    await submit(this.contactForm, async () => {
      this.status.set('sending');
      const { name, email, phone, message, consent } = this.model();
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            phone,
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
