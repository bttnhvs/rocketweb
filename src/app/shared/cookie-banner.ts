import { Component, computed, inject } from '@angular/core';
import { ConsentService } from '../core/consent.service';
import { injectPageLang } from '../core/page-lang';

const TEXT = {
  hu: {
    label: 'Süti-beállítások',
    text: 'Az oldal nem használ követő sütiket. Az időpontfoglaló viszont igen, ezért azt csak a hozzájárulásoddal töltöm be. Részletek:',
    link: 'adatkezelési tájékoztató',
    href: '/adatkezeles',
    decline: 'Elutasítom',
    accept: 'Elfogadom',
  },
  en: {
    label: 'Cookie settings',
    text: 'This site does not use tracking cookies. The booking calendar does, so I only load it with your consent. Details:',
    link: 'privacy notice',
    href: '/en/privacy',
    decline: 'Decline',
    accept: 'Accept',
  },
};

/**
 * Cookie notice. Not a blocking modal: a bar at the bottom, so the page stays
 * usable. Both buttons look equal (no "dark pattern" – declining is as easy
 * as accepting). Only shown in the browser, never in the prerendered HTML.
 * Follows the page language.
 */
@Component({
  selector: 'app-cookie-banner',
  template: `
    @if (consent.bannerVisible()) {
      <div
        role="region"
        [attr.aria-label]="t().label"
        class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface shadow-[0_-12px_32px_-16px_rgba(11,42,51,0.35)]"
      >
        <div class="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-gutter py-4">
          <p class="m-0 max-w-[720px] text-sm text-muted">
            {{ t().text }} <a [href]="t().href" class="text-primary underline underline-offset-2">{{ t().link }}</a>.
          </p>
          <div class="flex gap-3">
            <button type="button" (click)="consent.decline()"
                    class="rounded-full btn-outline px-5 py-2.5 font-semibold">{{ t().decline }}</button>
            <button type="button" (click)="consent.accept()"
                    class="rounded-full btn-primary border-[1.5px] border-primary px-5 py-2.5 font-semibold">{{ t().accept }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class CookieBanner {
  protected readonly consent = inject(ConsentService);
  private readonly lang = injectPageLang();
  protected readonly t = computed(() => TEXT[this.lang()]);
}
