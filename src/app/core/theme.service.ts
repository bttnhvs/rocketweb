import { DOCUMENT, Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

type Theme = 'light' | 'dark';
const STORAGE_KEY = 'rw-theme';

/**
 * Light / dark theme.
 * - The first paint is handled by the inline script in index.html (no flash).
 * - Here we keep the choice in a signal, toggle the `.dark` class and remember it.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly theme = signal<Theme>(this.initialTheme());

  constructor() {
    effect(() => {
      const dark = this.theme() === 'dark';
      this.document.documentElement.classList.toggle('dark', dark);
      if (this.isBrowser) {
        try {
          localStorage.setItem(STORAGE_KEY, this.theme());
        } catch {
          // Private mode etc. – the theme still works for this visit.
        }
      }
    });
  }

  toggle(): void {
    this.theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  private initialTheme(): Theme {
    // During prerendering there is no browser: build the light version.
    if (!this.isBrowser) return 'light';
    return this.document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }
}
