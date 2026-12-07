import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { FormField, email, form, required, submit, validate } from '@angular/forms/signals';
import { RevealDirective } from '../shared/reveal.directive';
import { ConsentService } from '../core/consent.service';
import { SITE } from '../core/site';

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Contact – Netlify Forms + Cal.com. No backend, no secrets in the repo.
 *
 * Netlify Forms: Netlify reads forms from the static HTML at deploy time. The
 * visible form's inputs get their `name` from Signal Forms, so a plain, hidden
 * copy (`hidden` attribute, never shown) declares the exact field names for
 * Netlify. We submit with fetch (no page reload): a urlencoded POST to "/"
 * with `form-name=kapcsolat`. Spam: the "bot-field" honeypot.
 *
 * Validation: Signal Forms – the model is one signal, rules live in the schema.
 * Cal.com: an iframe that loads only after third-party consent (ConsentService).
 */
@Component({
  selector: 'app-contact',
  imports: [RevealDirective, FormField],
  template: `
    <section id="kapcsolat" class="border-t border-line bg-soft">
      <div class="mx-auto grid max-w-page gap-12 px-gutter py-section md:grid-cols-2">
        <div appReveal="left" class="flex flex-col gap-5">
          <h2 class="m-0 text-4xl">Beszéljünk a weboldaladról</h2>
          <p class="m-0 text-muted">
            Írj üzenetet, vagy foglalj egy ingyenes online konzultációt. Egy munkanapon belül válaszolok.
          </p>
          <p class="m-0 text-sm text-subtle">
            Vagy hívj: <a [href]="'tel:' + site.phone" class="font-semibold text-text">{{ site.phoneDisplay }}</a>
          </p>

          @if (status() === 'sent') {
            <div role="status" class="rounded-card border border-primary/30 bg-surface p-6">
              <p class="m-0 font-display text-xl font-semibold">Köszönöm, megkaptam az üzeneted!</p>
              <p class="m-0 mt-2 text-muted">Egy munkanapon belül válaszolok a megadott e-mail-címre.</p>
            </div>
          } @else {
            <!-- For Netlify's deploy-time form detection only. Never displayed. -->
            <form name="kapcsolat" data-netlify="true" netlify-honeypot="bot-field" hidden>
              <input name="name" /><input name="email" /><textarea name="message"></textarea>
              <input name="consent" /><input name="bot-field" />
            </form>

            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4">
              <p class="hidden">
                <label>Ezt hagyd üresen: <input #botField tabindex="-1" autocomplete="off" /></label>
              </p>

              <div class="flex flex-col gap-1.5">
                <label for="cf-name" class="font-semibold">Neved</label>
                <input id="cf-name" autocomplete="name" [formField]="contactForm.name"
                       [attr.aria-invalid]="showError(contactForm.name)" aria-describedby="cf-name-err"
                       class="rounded-[10px] border border-line-strong bg-surface px-4 py-3" />
                <span id="cf-name-err" class="text-sm text-berry">{{ errorText(contactForm.name) }}</span>
              </div>

              <div class="flex flex-col gap-1.5">
                <label for="cf-email" class="font-semibold">E-mail-címed</label>
                <input id="cf-email" type="email" autocomplete="email" [formField]="contactForm.email"
                       [attr.aria-invalid]="showError(contactForm.email)" aria-describedby="cf-email-err"
                       class="rounded-[10px] border border-line-strong bg-surface px-4 py-3" />
                <span id="cf-email-err" class="text-sm text-berry">{{ errorText(contactForm.email) }}</span>
              </div>

              <div class="flex flex-col gap-1.5">
                <label for="cf-message" class="font-semibold">Miben segíthetek?</label>
                <textarea id="cf-message" rows="5" [formField]="contactForm.message"
                          [attr.aria-invalid]="showError(contactForm.message)" aria-describedby="cf-message-err"
                          class="rounded-[10px] border border-line-strong bg-surface px-4 py-3"></textarea>
                <span id="cf-message-err" class="text-sm text-berry">{{ errorText(contactForm.message) }}</span>
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="flex items-start gap-3 text-[15px]">
                  <input type="checkbox" [formField]="contactForm.consent"
                         [attr.aria-invalid]="showError(contactForm.consent)" aria-describedby="cf-consent-err"
                         class="mt-1 size-5 shrink-0 accent-primary" />
                  <span>
                    Elolvastam az <a href="/adatkezeles" class="text-primary">adatkezelési tájékoztatót</a>, és hozzájárulok,
                    hogy a megadott adataimat a kapcsolatfelvétel céljából kezeld.
                  </span>
                </label>
                <span id="cf-consent-err" class="text-sm text-berry">{{ errorText(contactForm.consent) }}</span>
              </div>

              @if (status() === 'error') {
                <p role="alert" class="m-0 text-berry">
                  Nem sikerült elküldeni. Próbáld újra, vagy írj közvetlenül: {{ site.email }}
                </p>
              }

              <button type="submit" [disabled]="status() === 'sending'"
                      class="self-start rounded-[10px] bg-primary px-6 py-4 font-semibold text-on-primary disabled:opacity-60">
                {{ status() === 'sending' ? 'Küldés…' : 'Üzenet küldése' }}
              </button>
            </form>
          }
        </div>

        <div appReveal="right" class="min-h-[520px] overflow-hidden rounded-card border border-line bg-surface">
          @if (!site.calLink) {
            <div class="flex h-full min-h-[520px] flex-col items-center justify-center gap-3 p-8 text-center">
              <p class="m-0 font-display text-xl font-semibold">Online időpontfoglalás hamarosan</p>
              <p class="m-0 max-w-[340px] text-muted">Addig írj üzenetet az űrlapon, és egyeztetünk egy időpontot.</p>
            </div>
          } @else if (consent.thirdPartyAllowed()) {
            <iframe [src]="calUrl()" title="Időpontfoglalás (Cal.com)" loading="lazy" class="block h-[620px] w-full border-0"></iframe>
          } @else {
            <div class="flex h-full min-h-[520px] flex-col items-center justify-center gap-4 p-8 text-center">
              <p class="m-0 font-display text-xl font-semibold">Foglalj ingyenes konzultációt</p>
              <p class="m-0 max-w-[360px] text-sm text-muted">
                Az időpontfoglaló a Cal.com szolgáltatása, és sütiket használ. Csak akkor töltöm be, ha hozzájárulsz.
              </p>
              <button type="button" (click)="consent.accept()"
                      class="rounded-[10px] bg-primary px-6 py-3.5 font-semibold text-on-primary">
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

  protected readonly model = signal({ name: '', email: '', message: '', consent: false });
  protected readonly contactForm = form(this.model, (p) => {
    required(p.name, { message: 'Add meg a neved.' });
    required(p.email, { message: 'Add meg az e-mail-címed.' });
    email(p.email, { message: 'Ez nem tűnik érvényes e-mail-címnek.' });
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
      const { name, email, message } = this.model();
      const body = new URLSearchParams({
        'form-name': 'kapcsolat',
        name,
        email,
        message,
        consent: 'igen',
        // Humans never fill this; Netlify drops submissions where it has a value.
        'bot-field': this.botField()?.nativeElement.value ?? '',
      });
      try {
        const response = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });
        this.status.set(response.ok ? 'sent' : 'error');
      } catch {
        this.status.set('error');
      }
      return undefined;
    });
  }
}
