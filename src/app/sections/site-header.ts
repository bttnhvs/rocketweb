import { Component, inject } from '@angular/core';
import { Logo } from '../shared/logo';
import { ThemeService } from '../core/theme.service';

/**
 * Sticky header – finished reference component.
 * Look at it for the patterns used everywhere: standalone, signals,
 * Tailwind tokens (bg-bg, text-muted, border-line…), accessible buttons.
 *
 * TODO (later): mobile menu (hamburger) under 768px.
 */
@Component({
  selector: 'app-site-header',
  imports: [Logo],
  template: `
    <header
      class="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md supports-[backdrop-filter]:bg-bg/80"
    >
      <div class="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-gutter py-4">
        <a href="#top" aria-label="RocketWeb – főoldal" class="no-underline"><app-logo /></a>

        <nav aria-label="Fő navigáció" class="flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
          @for (item of nav; track item.href) {
            <a [href]="item.href" class="text-text no-underline hover:text-primary">{{ item.label }}</a>
          }
        </nav>

        <div class="flex items-center gap-3">
          <button
            type="button"
            (click)="theme.toggle()"
            [attr.aria-pressed]="isDark()"
            [attr.aria-label]="isDark() ? 'Világos téma' : 'Sötét téma'"
            class="grid size-11 place-items-center rounded-full border border-line bg-surface text-text"
          >
            @if (isDark()) {
              <!-- sun -->
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            } @else {
              <!-- moon -->
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            }
          </button>
          <a href="/en" hreflang="en" class="text-sm text-subtle no-underline">HU · EN</a>
          <a
            href="#kapcsolat"
            class="rounded-[10px] bg-primary px-5 py-3 text-[15px] font-semibold text-on-primary no-underline"
            >Ingyenes konzultáció</a
          >
        </div>
      </div>
    </header>
  `,
})
export class SiteHeader {
  protected readonly theme = inject(ThemeService);
  protected readonly isDark = () => this.theme.theme() === 'dark';

  protected readonly nav = [
    { href: '#csomagok', label: 'Csomagok' },
    { href: '#munkaim', label: 'Munkáim' },
    { href: '#folyamat', label: 'Hogyan dolgozom' },
    { href: '#gyik', label: 'GYIK' },
    { href: '#kapcsolat', label: 'Kapcsolat' },
  ];
}
