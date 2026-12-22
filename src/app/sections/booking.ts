import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ConsentService } from '../core/consent.service';
import { SITE } from '../core/site';

const TEXT = {
  hu: {
    id: 'idopont',
    title: 'Foglalj időpontot',
    intro: 'Válassz egy szabad időpontot egy ingyenes, 30 perces online konzultációra – átbeszéljük, milyen oldal kell a vállalkozásodnak.',
    soonTitle: 'Az online naptár hamarosan elérhető',
    soonText: 'Addig írj az űrlapon, és egyeztetünk egy időpontot.',
    soonLink: 'Az űrlaphoz',
    soonHref: '/kapcsolat#kapcsolat',
    frameTitle: 'Időpontfoglalás',
    consentTitle: 'Foglalj ingyenes konzultációt',
    consentText: 'A naptár egy külső szolgáltatás, ami sütiket használ. Csak akkor töltöm be itt, ha hozzájárulsz – vagy megnyithatod új lapon.',
    load: 'Naptár betöltése',
    newTab: 'Megnyitás új lapon ↗',
  },
  en: {
    id: 'booking',
    title: 'Book a call',
    intro: 'Pick a free slot for a free 30-minute online consultation – we talk through what kind of website your business needs.',
    soonTitle: 'Online booking is coming soon',
    soonText: 'Until then, send me a message with the form and we will find a time.',
    soonLink: 'Go to the form',
    soonHref: '/en/contact#contact',
    frameTitle: 'Booking',
    consentTitle: 'Book a free consultation',
    consentText: 'The calendar is an external service that uses cookies. I only load it here if you agree – or you can open it in a new tab.',
    load: 'Load the calendar',
    newTab: 'Open in a new tab ↗',
  },
};

/**
 * Online booking – a Google Calendar appointment page or Cal.com, embedded in
 * an iframe. The booking service sets its own cookies, so the iframe loads only
 * after third-party consent (ConsentService); until then a button asks for it,
 * and a plain link opens the booking page in a new tab instead.
 * Without SITE.bookingUrl it shows a "coming soon" box.
 */
@Component({
  selector: 'app-booking',
  template: `
    <section [id]="t().id" class="bg-bg">
      <div class="mx-auto flex max-w-page flex-col gap-6 px-gutter py-section">
        <div class="flex flex-col gap-2">
          <h2 class="m-0 text-4xl">{{ t().title }}<span class="text-berry">.</span></h2>
          <p class="m-0 max-w-[640px] text-muted">{{ t().intro }}</p>
        </div>

        <div class="overflow-hidden rounded-card border border-line bg-surface">
          @if (!site.bookingUrl) {
            <div class="flex min-h-[320px] flex-col items-center justify-center gap-3 p-8 text-center">
              <p class="m-0 font-display text-xl font-semibold">{{ t().soonTitle }}</p>
              <p class="m-0 max-w-[380px] text-muted">{{ t().soonText }}</p>
              <a [href]="t().soonHref" class="rounded-full btn-primary px-6 py-3 font-semibold no-underline">{{ t().soonLink }}</a>
            </div>
          } @else if (consent.thirdPartyAllowed()) {
            <iframe [src]="safeUrl()" [title]="t().frameTitle" loading="lazy" class="block h-[680px] w-full border-0"></iframe>
          } @else {
            <div class="flex min-h-[320px] flex-col items-center justify-center gap-4 p-8 text-center">
              <p class="m-0 font-display text-xl font-semibold">{{ t().consentTitle }}</p>
              <p class="m-0 max-w-[420px] text-sm text-muted">{{ t().consentText }}</p>
              <div class="flex flex-wrap justify-center gap-3">
                <button type="button" (click)="consent.accept()" class="rounded-full btn-primary px-6 py-3 font-semibold">{{ t().load }}</button>
                <a [href]="site.bookingUrl" target="_blank" rel="noopener" class="rounded-full btn-outline px-6 py-3 font-semibold no-underline">
                  {{ t().newTab }}
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class BookingSection {
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly t = computed(() => TEXT[this.lang()]);
  protected readonly site = SITE;
  protected readonly consent = inject(ConsentService);
  private readonly sanitizer = inject(DomSanitizer);

  /** The URL is a constant from site.ts (not user input), so trusting it is safe. */
  protected readonly safeUrl = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(SITE.bookingUrl));
}
