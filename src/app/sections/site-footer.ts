import { Component, computed, inject } from '@angular/core';
import { injectPageLang } from '../core/page-lang';
import { ConsentService } from '../core/consent.service';
import { SITE } from '../core/site';
import { SocialLinks } from '../shared/social-links';

const TEXT = {
  hu: { nav: 'Jogi információk', privacy: 'Adatkezelési tájékoztató', privacyHref: '/adatkezeles', imprint: 'Impresszum', imprintHref: '/impresszum', cookies: 'Süti-beállítások' },
  en: { nav: 'Legal information', privacy: 'Privacy notice', privacyHref: '/en/privacy', imprint: 'Imprint', imprintHref: '/en/imprint', cookies: 'Cookie settings' },
};

/** Footer: owner + contact, legal pages and a button that reopens the cookie notice. Follows the page language. */
@Component({
  selector: 'app-site-footer',
  imports: [SocialLinks],
  template: `
    <footer class="bg-band text-sm text-[#c5dadf]">
      <div class="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-gutter py-10">
        <div class="flex flex-wrap items-center gap-4">
          <span>© {{ year }} {{ site.owner }} · {{ site.name }} · {{ site.email }}</span>
          <app-social-links tone="dark" [lang]="lang()" />
        </div>
        <nav [attr.aria-label]="t().nav" class="flex flex-wrap items-center gap-5">
          <a [href]="t().privacyHref" class="text-blush">{{ t().privacy }}</a>
          <a [href]="t().imprintHref" class="text-blush">{{ t().imprint }}</a>
          <button type="button" (click)="consent.reopen()" class="text-blush underline">{{ t().cookies }}</button>
        </nav>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly site = SITE;
  protected readonly consent = inject(ConsentService);
  /** Prerender time = build time; fine for a © line, the site is rebuilt on every deploy. */
  protected readonly year = new Date().getFullYear();

  protected readonly lang = injectPageLang();
  protected readonly t = computed(() => TEXT[this.lang()]);
}
