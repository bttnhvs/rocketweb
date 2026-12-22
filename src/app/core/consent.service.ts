import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type ConsentChoice = 'accepted' | 'declined';
const STORAGE_KEY = 'rw-consent';

/**
 * Cookie / third-party consent.
 * The site itself sets no tracking cookies. Consent is only about third-party
 * embeds (Google Calendar booking), which load only after `accepted`.
 * - `choice` is null until the visitor decides → the banner is shown.
 * - `reopen()` (footer "Süti-beállítások") shows the banner again.
 */
@Injectable({ providedIn: 'root' })
export class ConsentService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly choice = signal<ConsentChoice | null>(this.read());
  private readonly forcedOpen = signal(false);

  /** Prerendered HTML never contains the banner; the browser decides. */
  readonly bannerVisible = computed(() => this.isBrowser && (this.choice() === null || this.forcedOpen()));
  readonly thirdPartyAllowed = computed(() => this.choice() === 'accepted');

  accept(): void {
    this.save('accepted');
  }

  decline(): void {
    this.save('declined');
  }

  reopen(): void {
    this.forcedOpen.set(true);
  }

  private save(choice: ConsentChoice): void {
    this.choice.set(choice);
    this.forcedOpen.set(false);
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Storage blocked: the choice still holds for this visit.
    }
  }

  private read(): ConsentChoice | null {
    if (!this.isBrowser) return null;
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'accepted' || value === 'declined' ? value : null;
    } catch {
      return null;
    }
  }
}
