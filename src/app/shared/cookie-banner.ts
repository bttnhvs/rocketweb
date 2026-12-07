import { Component, inject } from '@angular/core';
import { ConsentService } from '../core/consent.service';

/**
 * Cookie notice. Not a blocking modal: a bar at the bottom, so the page stays
 * usable. Both buttons look equal (no "dark pattern" – declining is as easy
 * as accepting). Only shown in the browser, never in the prerendered HTML.
 */
@Component({
  selector: 'app-cookie-banner',
  template: `
    @if (consent.bannerVisible()) {
      <div
        role="region"
        aria-label="Süti-beállítások"
        class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface shadow-[0_-12px_32px_-16px_rgba(11,42,51,0.35)]"
      >
        <div class="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-gutter py-4">
          <p class="m-0 max-w-[720px] text-sm text-muted">
            Az oldal nem használ követő sütiket. Az időpontfoglaló (Cal.com) viszont igen, ezért azt csak a hozzájárulásoddal
            töltöm be. Részletek: <a href="/adatkezeles" class="text-primary">adatkezelési tájékoztató</a>.
          </p>
          <div class="flex gap-3">
            <button type="button" (click)="consent.decline()"
                    class="rounded-[10px] border-[1.5px] border-text px-5 py-2.5 font-semibold text-text">Elutasítom</button>
            <button type="button" (click)="consent.accept()"
                    class="rounded-[10px] border-[1.5px] border-primary bg-primary px-5 py-2.5 font-semibold text-on-primary">Elfogadom</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class CookieBanner {
  protected readonly consent = inject(ConsentService);
}
