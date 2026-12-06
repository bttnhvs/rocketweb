import { Component } from '@angular/core';

/**
 * Footer with legal links. TODO: /adatkezeles and /impresszum pages.
 */
@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="bg-band text-sm text-[#c5dadf]">
      <div class="mx-auto flex max-w-page flex-wrap justify-between gap-4 px-gutter py-10">
        <span>© {{ year }} [Teljes név, egyéni vállalkozó] · [E-MAIL]</span>
        <nav aria-label="Jogi információk" class="flex flex-wrap gap-5">
          <a href="/adatkezeles" class="text-blush">Adatkezelési tájékoztató</a>
          <a href="/impresszum" class="text-blush">Impresszum</a>
          <!-- TODO: cookie settings button that reopens the consent banner -->
        </nav>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly year = new Date().getFullYear();
}
