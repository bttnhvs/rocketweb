import { Component, computed, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ConsentService } from '../core/consent.service';
import { SITE } from '../core/site';

/**
 * Online booking (id="idopont") – a Google Calendar appointment page or Cal.com,
 * embedded in an iframe. The booking service sets its own cookies, so the iframe
 * loads only after third-party consent (ConsentService); until then a button asks
 * for it, and a plain link opens the booking page in a new tab instead.
 * Without SITE.bookingUrl it shows a "coming soon" box that points to the form.
 */
@Component({
  selector: 'app-booking',
  template: `
    <section id="idopont" class="bg-bg">
      <div class="mx-auto flex max-w-page flex-col gap-6 px-gutter py-section">
        <div class="flex flex-col gap-2">
          <h2 class="m-0 text-4xl">Foglalj időpontot<span class="text-berry">.</span></h2>
          <p class="m-0 max-w-[640px] text-muted">
            Válassz egy szabad időpontot egy ingyenes, 30 perces online konzultációra – átbeszéljük, milyen oldal kell a vállalkozásodnak.
          </p>
        </div>

        <div class="overflow-hidden rounded-card border border-line bg-surface">
          @if (!site.bookingUrl) {
            <div class="flex min-h-[320px] flex-col items-center justify-center gap-3 p-8 text-center">
              <p class="m-0 font-display text-xl font-semibold">Az online naptár hamarosan elérhető</p>
              <p class="m-0 max-w-[380px] text-muted">Addig írj az űrlapon, és egyeztetünk egy időpontot.</p>
              <a href="/kapcsolat#kapcsolat" class="rounded-full btn-primary px-6 py-3 font-semibold no-underline">Az űrlaphoz</a>
            </div>
          } @else if (consent.thirdPartyAllowed()) {
            <iframe [src]="safeUrl()" title="Időpontfoglalás" loading="lazy" class="block h-[680px] w-full border-0"></iframe>
          } @else {
            <div class="flex min-h-[320px] flex-col items-center justify-center gap-4 p-8 text-center">
              <p class="m-0 font-display text-xl font-semibold">Foglalj ingyenes konzultációt</p>
              <p class="m-0 max-w-[420px] text-sm text-muted">
                A naptár egy külső szolgáltatás, ami sütiket használ. Csak akkor töltöm be itt, ha hozzájárulsz – vagy megnyithatod új lapon.
              </p>
              <div class="flex flex-wrap justify-center gap-3">
                <button type="button" (click)="consent.accept()" class="rounded-full btn-primary px-6 py-3 font-semibold">Naptár betöltése</button>
                <a [href]="site.bookingUrl" target="_blank" rel="noopener" class="rounded-full btn-outline px-6 py-3 font-semibold no-underline">
                  Megnyitás új lapon ↗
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
  protected readonly site = SITE;
  protected readonly consent = inject(ConsentService);
  private readonly sanitizer = inject(DomSanitizer);

  /** The URL is a constant from site.ts (not user input), so trusting it is safe. */
  protected readonly safeUrl = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(SITE.bookingUrl));
}
