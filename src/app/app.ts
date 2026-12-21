import { Component, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './sections/site-header';
import { SiteFooter } from './sections/site-footer';
import { CookieBanner } from './shared/cookie-banner';
import { ScrollUi } from './shared/scroll-ui';
import { injectPageLang } from './core/page-lang';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter, CookieBanner, ScrollUi],
  template: `
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2">
      {{ lang() === 'en' ? 'Skip to content' : 'Ugrás a tartalomhoz' }}
    </a>
    <app-site-header />
    <main id="main">
      <router-outlet />
    </main>
    <app-site-footer />
    <app-scroll-ui />
    <app-cookie-banner />
  `,
})
export class App {
  protected readonly lang = injectPageLang();

  constructor() {
    // The router scrolls to #anchors itself (anchorScrolling) and ignores CSS
    // scroll-padding, so tell it to leave room for the sticky header (+8px air).
    inject(ViewportScroller).setOffset(() => [0, (document.querySelector('header')?.offsetHeight ?? 0) + 8]);
  }
}
