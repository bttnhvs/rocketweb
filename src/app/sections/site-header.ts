import { Component, computed, inject, signal } from '@angular/core';
import { LANG_PAIRS } from '../core/lang-pairs';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { Logo } from '../shared/logo';
import { ThemeService } from '../core/theme.service';

/**
 * Sticky header (stays on top while scrolling; translucent + blur).
 * - Wide screens (xl, ≥1280px): logo · nav · theme / language / CTA in one row.
 *   (The full row needs ~1070px with the side gutters, so lg/1024px was too early.)
 * - Below xl: logo · theme · hamburger. The hamburger opens a panel with the
 *   same links (aria-expanded + aria-controls, closes on link click and Esc).
 * - Language follows the URL: /en… shows English labels and a link back to HU.
 * Links use "/#section" so they also work from sub-pages (/arak, /impresszum…).
 */
@Component({
  selector: 'app-site-header',
  imports: [Logo],
  host: { '(document:keydown.escape)': 'menuOpen.set(false)' },
  template: `
    <header class="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md supports-[backdrop-filter]:bg-bg/80">
      <div class="mx-auto flex max-w-page items-center justify-between gap-4 px-gutter py-4">
        <a [href]="t().home" [attr.aria-label]="t().homeLabel" [title]="t().homeTitle" class="no-underline"><app-logo /></a>

        <nav [attr.aria-label]="t().navLabel" class="hidden gap-x-5 text-[15px] xl:flex">
          @for (item of t().nav; track item.href) {
            <a [href]="item.href" class="text-text no-underline hover:text-primary">{{ item.label }}</a>
          }
        </nav>

        <div class="flex items-center gap-3">
          <button
            type="button"
            (click)="theme.toggle()"
            [attr.aria-pressed]="isDark()"
            [attr.aria-label]="isDark() ? t().light : t().dark"
            class="grid size-11 place-items-center rounded-full btn-icon"
          >
            @if (isDark()) {
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            } @else {
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            }
          </button>
          <!-- Language switch: round like the theme toggle; shows the code ("EN"), the label is read out.
               No room on the narrowest phones: there it is only in the menu. -->
          <a [href]="otherHref()" [attr.hreflang]="t().otherLang.code" [attr.lang]="t().otherLang.code"
             [attr.aria-label]="t().otherLang.label"
             class="grid size-11 place-items-center rounded-full btn-icon text-[13px] font-bold max-[359px]:hidden tracking-wide no-underline uppercase">{{ t().otherLang.code }}</a>
          <a [href]="t().cta.href" class="hidden rounded-full btn-primary px-5 py-3 text-[15px] font-semibold no-underline sm:inline-block">
            {{ t().cta.label }}
          </a>

          <!-- Hamburger: only below xl -->
          <button
            type="button"
            class="grid size-11 place-items-center rounded-full btn-icon xl:hidden"
            [attr.aria-expanded]="menuOpen()"
            aria-controls="mobile-menu"
            [attr.aria-label]="menuOpen() ? t().closeMenu : t().openMenu"
            (click)="menuOpen.update((open) => !open)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              @if (menuOpen()) {
                <path d="M6 6l12 12M18 6L6 18" />
              } @else {
                <path d="M4 7h16M4 12h16M4 17h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      @if (menuOpen()) {
        <div id="mobile-menu" class="border-t border-line bg-bg xl:hidden">
          <nav [attr.aria-label]="t().navLabel" class="mx-auto flex max-w-page flex-col px-gutter py-3">
            @for (item of t().nav; track item.href) {
              <a [href]="item.href" (click)="menuOpen.set(false)"
                 class="border-b border-line py-3.5 text-lg text-text no-underline hover:text-primary">{{ item.label }}</a>
            }
            <div class="flex flex-wrap items-center justify-between gap-4 py-4">
              <a [href]="otherHref()" [attr.hreflang]="t().otherLang.code" [attr.lang]="t().otherLang.code"
                 class="text-subtle no-underline">{{ t().otherLang.label }}</a>
              <a [href]="t().cta.href" (click)="menuOpen.set(false)"
                 class="rounded-full btn-primary px-5 py-3 font-semibold no-underline">{{ t().cta.label }}</a>
            </div>
          </nav>
        </div>
      }
    </header>
  `,
})
export class SiteHeader {
  protected readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  protected readonly isDark = computed(() => this.theme.theme() === 'dark');
  protected readonly menuOpen = signal(false);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  private readonly isEn = computed(() => this.url().startsWith('/en'));

  /** All header texts for the current language. */
  protected readonly t = computed(() => (this.isEn() ? EN : HU));

  /** The language switch leads to the same page in the other language when it has a pair. */
  protected readonly otherHref = computed(() => {
    const path = this.url().split(/[?#]/)[0] || '/';
    const pair = this.isEn() ? LANG_PAIRS.find(([, en]) => en === path) : LANG_PAIRS.find(([hu]) => hu === path);
    return pair ? pair[this.isEn() ? 0 : 1] : this.t().otherLang.href;
  });
}

const HU = {
  home: '/',
  homeLabel: 'RocketWeb – főoldal',
  homeTitle: 'Vissza a főoldalra',
  navLabel: 'Fő navigáció',
  nav: [
    { href: '/arak', label: 'Árak' },
    { href: '/munkaim', label: 'Referenciák' },
    { href: '/rolam', label: 'Rólam' },
    { href: '/blog', label: 'Blog' },
    { href: '/kapcsolat', label: 'Kapcsolat' },
  ],
  cta: { href: '/kapcsolat', label: 'Ingyenes konzultáció' },
  otherLang: { href: '/en', code: 'en', label: 'English' },
  light: 'Világos téma',
  dark: 'Sötét téma',
  openMenu: 'Menü megnyitása',
  closeMenu: 'Menü bezárása',
};

const EN: typeof HU = {
  home: '/en',
  homeLabel: 'RocketWeb – home',
  homeTitle: 'Back to the home page',
  navLabel: 'Main navigation',
  nav: [
    { href: '/en/pricing', label: 'Pricing' },
    { href: '/en/work', label: 'References' },
    { href: '/en/about', label: 'About' },
    { href: '/en/blog', label: 'Blog' },
    { href: '/en/contact', label: 'Contact' },
  ],
  cta: { href: '/en/contact', label: 'Free consultation' },
  otherLang: { href: '/', code: 'hu', label: 'Magyar' },
  light: 'Light theme',
  dark: 'Dark theme',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
};
