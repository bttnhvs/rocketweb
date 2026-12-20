import { Component, inject } from '@angular/core';
import { ConsentService } from '../core/consent.service';
import { SITE } from '../core/site';
import { SocialLinks } from '../shared/social-links';

/** Footer: owner + contact, legal pages and a button that reopens the cookie notice. */
@Component({
  selector: 'app-site-footer',
  imports: [SocialLinks],
  template: `
    <footer class="bg-band text-sm text-[#c5dadf]">
      <div class="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-gutter py-10">
        <div class="flex flex-wrap items-center gap-4">
          <span>© {{ year }} {{ site.owner }} · {{ site.name }} · {{ site.email }}</span>
          <app-social-links tone="dark" />
        </div>
        <nav aria-label="Jogi információk" class="flex flex-wrap items-center gap-5">
          <a href="/adatkezeles" class="text-blush">Adatkezelési tájékoztató</a>
          <a href="/impresszum" class="text-blush">Impresszum</a>
          <button type="button" (click)="consent.reopen()" class="text-blush underline">Süti-beállítások</button>
        </nav>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly site = SITE;
  protected readonly consent = inject(ConsentService);
  /** Prerender time = build time; fine for a © line, the site is rebuilt on every push. */
  protected readonly year = new Date().getFullYear();
}
