import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './sections/site-header';
import { SiteFooter } from './sections/site-footer';
import { CookieBanner } from './shared/cookie-banner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter, CookieBanner],
  template: `
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2">
      Ugrás a tartalomhoz
    </a>
    <app-site-header />
    <main id="main">
      <router-outlet />
    </main>
    <app-site-footer />
    <app-cookie-banner />
  `,
})
export class App {}
