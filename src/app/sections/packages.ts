import { RevealDirective } from '../shared/reveal.directive';
import { Component, computed, signal } from '@angular/core';
import packages from '../data/packages.json';
import addons from '../data/addons.json';
import { Addon, BillingMode, Package } from '../models/content';

/** Terms shown under the cards – they depend on the billing mode. */
const TERMS: Record<BillingMode, string[]> = {
  monthly: [
    '0 Ft induló díj, az első havidíjat átadás után fizeted',
    'Minimum 12 hónap, utána havonta lemondható',
    '24 hónap után az oldal végleg a tiéd',
    'Bármikor válthatsz nagyobb csomagra',
  ],
  oneTime: [
    '50% előleg kezdéskor, 50% átadáskor',
    'Az oldal és a domain az első naptól a tiéd',
    'Szerződésben rögzített határidő',
    'Ha nem tetszik az első terv, díjmentesen újratervezem',
  ],
};

/**
 * Packages with a monthly / one-time switch.
 * One signal (`billing`) drives everything: the pressed toggle button, every
 * price, the small line under the price and the terms box (`computed`).
 */
@Component({
  selector: 'app-packages',
  imports: [RevealDirective],
  template: `
    <section id="csomagok" class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div class="flex flex-col gap-3">
          <h2 appReveal class="m-0 text-4xl">Csomagok és árak</h2>
          <p class="m-0 max-w-[600px] text-muted">
            Fizess havonta, induló költség nélkül, vagy egyszerre. Az árak végösszegek, rejtett költség nincs.
          </p>
        </div>

        <div role="group" aria-label="Fizetési mód" class="flex gap-1 rounded-[10px] border border-line bg-surface p-1">
          @for (option of billingOptions; track option.value) {
            <button
              type="button"
              [attr.aria-pressed]="billing() === option.value"
              (click)="billing.set(option.value)"
              class="rounded-[7px] px-[18px] py-2.5 text-[15px] font-semibold transition-colors"
              [class]="billing() === option.value ? 'bg-primary text-on-primary' : 'bg-transparent text-text hover:bg-soft'"
            >
              {{ option.label }}
            </button>
          }
        </div>
      </div>

      <div class="grid items-stretch gap-6 md:grid-cols-3">
        @for (p of packages; track p.id) {
          <article
            appReveal
            class="flex flex-col gap-4 rounded-card bg-surface p-8"
            [class]="p.featured ? 'border-2 border-primary' : 'border border-line'"
            [attr.aria-label]="p.name + ' csomag'"
          >
            @if (p.featured) {
              <span class="self-start rounded-full bg-berry px-2.5 py-1 text-xs font-semibold text-on-primary">
                Legnépszerűbb
              </span>
            }
            <h3 class="m-0 text-[26px]">{{ p.name }}</h3>
            <p class="m-0 text-[15px] text-muted">{{ p.description }}</p>

            <div class="flex flex-col gap-1">
              <!-- aria-live: screen readers announce the new price after switching. -->
              <p class="m-0 font-display text-4xl font-bold" aria-live="polite">
                {{ price(billing() === 'monthly' ? p.monthly : p.oneTime) }}
                <span class="text-[15px] font-medium text-subtle">{{ unit() }}</span>
              </p>
              <p class="m-0 text-[13px] text-subtle">{{ priceNote() }}</p>
            </div>

            <p class="m-0 text-sm font-semibold text-primary">Átfutás: {{ p.delivery }}</p>

            <ul class="m-0 flex grow flex-col gap-2 pl-5 text-[15px]">
              @for (f of p.features; track f) {
                <li>{{ f }}</li>
              }
            </ul>

            <a
              href="#kapcsolat"
              class="rounded-lg p-3.5 text-center font-semibold no-underline"
              [class]="p.featured ? 'bg-primary text-on-primary' : 'border-[1.5px] border-text text-text'"
            >
              Ezt kérem<span class="sr-only">: {{ p.name }} csomag</span>
            </a>
          </article>
        }
      </div>

      <ul
        class="m-0 grid list-none gap-x-8 gap-y-3 rounded-card bg-primary/10 px-7 py-6 text-sm sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Feltételek"
      >
        @for (t of terms(); track t) {
          <li class="flex items-start gap-2.5">
            <span aria-hidden="true" class="font-bold text-primary">✓</span>
            <span>{{ t }}</span>
          </li>
        }
      </ul>

      <div class="flex flex-col gap-4">
        <h3 appReveal class="m-0 text-2xl">Kiegészítők</h3>
        <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          @for (a of addons; track a.name; let i = $index) {
            <li
              class="flex items-baseline justify-between gap-4 rounded-[10px] border border-line bg-surface px-5 py-4"
            >
              <span class="text-[15px]">{{ a.name }}</span>
              <span
                class="font-display font-bold whitespace-nowrap"
                [class]="i % 3 === 2 ? 'text-berry' : 'text-primary'"
                >{{ a.price }}</span
              >
            </li>
          }
        </ul>
        <p class="m-0 text-[13px] text-subtle">
          * havidíjas csomagnál. Az árak alanyi adómentes egyéni vállalkozóként végösszegek (ÁFA nélkül).
        </p>
      </div>
    </section>
  `,
})
export class PackagesSection {
  protected readonly packages = packages as Package[];
  protected readonly addons: Addon[] = addons;
  protected readonly billing = signal<BillingMode>('monthly');

  protected readonly billingOptions: { value: BillingMode; label: string }[] = [
    { value: 'monthly', label: 'Havidíjas' },
    { value: 'oneTime', label: 'Egyszeri díj' },
  ];

  /** Derived state: recalculated only when `billing` changes. */
  protected readonly terms = computed(() => TERMS[this.billing()]);
  protected readonly unit = computed(() => (this.billing() === 'monthly' ? '/ hó' : 'egyszeri'));
  protected readonly priceNote = computed(() =>
    this.billing() === 'monthly'
      ? '0 Ft induló díj · min. 12 hónap'
      : '+ 24 000 Ft/év üzemeltetés (tárhely, SSL, frissítés)',
  );

  /**
   * Formats 14900 → "14 900 Ft" and 8900 → "8 900 Ft".
   * Not Intl.NumberFormat('hu-HU'): it leaves 4-digit numbers ungrouped ("8900"),
   * and its `useGrouping: 'always'` fix needs a newer TS lib than our ES2022.
   * The regex puts a non-breaking space ( ) before every group of 3 digits,
   * so "8 900 Ft" never breaks across two lines.
   */
  protected price(value: number): string {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Ft';
  }
}
