import { RevealDirective } from '../shared/reveal.directive';
import { Component, booleanAttribute, computed, input, signal } from '@angular/core';
import packages from '../data/packages.json';
import packagesEn from '../data/packages.en.json';
import addons from '../data/addons.json';
import addonsEn from '../data/addons.en.json';
import { Addon, BillingMode, Package } from '../models/content';
import { formatHuf } from '../shared/format';

/** Terms shown under the cards – they depend on the billing mode. */
const TERMS_HU: Record<BillingMode, string[]> = {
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

const TERMS_EN: Record<BillingMode, string[]> = {
  monthly: [
    'No setup fee, the first monthly fee is due after handover',
    'Minimum 12 months, then cancel any month',
    'After 24 months the site is yours for good',
    'Upgrade to a bigger package any time',
  ],
  oneTime: [
    '50% deposit at the start, 50% at handover',
    'The site and the domain are yours from day one',
    'Deadline fixed in the contract',
    'If you don\'t like the first design, I redesign it for free',
  ],
};

/** All texts of the section, per language. */
const TEXT = {
  hu: {
    id: 'csomagok',
    title: 'Csomagok és árak',
    intro: 'Fizess havonta, induló költség nélkül, vagy egyszerre. Az árak végösszegek, rejtett költség nincs.',
    details: 'Részletes összehasonlítás →',
    detailsHref: '/arak',
    billingLabel: 'Fizetési mód',
    monthly: 'Havidíjas',
    oneTime: 'Egyszeri díj',
    pkgSuffix: ' csomag',
    popular: 'Legnépszerűbb',
    delivery: 'Átfutás:',
    contactHref: '#kapcsolat',
    choose: 'Ezt kérem',
    termsLabel: 'Feltételek',
    addons: 'Kiegészítők',
    footnote: '* havidíjas csomagnál. Az árak alanyi adómentes egyéni vállalkozóként végösszegek (ÁFA nélkül).',
    perMonth: '/ hó',
    once: 'egyszeri',
    monthlyNote: '0 Ft induló díj · min. 12 hónap',
    oneTimeNote: '+ 19 000 Ft/év üzemeltetés (tárhely, SSL, frissítés)',
    terms: TERMS_HU,
  },
  en: {
    id: 'packages',
    title: 'Packages and prices',
    intro: 'Pay monthly with no setup fee, or pay once. Prices are final, no hidden costs.',
    details: 'Full comparison →',
    detailsHref: '/en/pricing',
    billingLabel: 'Billing',
    monthly: 'Monthly',
    oneTime: 'One-off',
    pkgSuffix: ' package',
    popular: 'Most popular',
    delivery: 'Delivery:',
    contactHref: '#contact',
    choose: 'I want this',
    termsLabel: 'Terms',
    addons: 'Add-ons',
    footnote: '* with the monthly plan. Final prices; as a tax-exempt sole trader I charge no VAT.',
    perMonth: '/ month',
    once: 'one-off',
    monthlyNote: 'No setup fee · min. 12 months',
    oneTimeNote: '+ 19 000 Ft / year for hosting, SSL and updates',
    terms: TERMS_EN,
  },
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
    <section [id]="tx().id" class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div class="flex flex-col gap-3">
          <h2 appReveal class="m-0 text-4xl">{{ tx().title }}</h2>
          <p appReveal class="m-0 max-w-[600px] text-muted delay-120">{{ tx().intro }}</p>
          @if (detailsLink()) {
            <a [href]="tx().detailsHref" class="self-start font-semibold text-primary underline-offset-4 hover:underline">{{ tx().details }}</a>
          }
        </div>

        <div role="group" [attr.aria-label]="tx().billingLabel" class="flex gap-1 rounded-full border border-line bg-surface p-1">
          @for (option of billingOptions(); track option.value) {
            <button
              type="button"
              [attr.aria-pressed]="billing() === option.value"
              (click)="billing.set(option.value)"
              class="rounded-full px-[18px] py-2.5 text-[15px] font-semibold transition-colors"
              [class]="billing() === option.value ? 'bg-primary text-on-primary' : 'bg-transparent text-text hover:bg-soft'"
            >
              {{ option.label }}
            </button>
          }
        </div>
      </div>

      <div class="grid items-stretch gap-6 md:grid-cols-3">
        @for (p of packages(); track p.id) {
          <!-- The featured package is a "space" card: always dark (also in light theme),
               starfield + teal glow, lifted a bit on wide screens. -->
          <article
            appReveal
            class="relative flex flex-col gap-4 overflow-hidden rounded-card p-8"
            [class]="p.featured ? 'space-card space-dots' : 'border border-line bg-surface'"
            [attr.aria-label]="p.name + tx().pkgSuffix"
          >
            @if (p.featured) {
              <span class="self-start rounded-md bg-[#9d174d] px-2.5 py-1 text-xs font-bold text-white">
                {{ tx().popular }}
              </span>
            }
            <h3 class="m-0 text-[26px]">{{ p.name }}</h3>
            <p class="m-0 text-[15px]" [class]="p.featured ? 'text-[#c5dadf]' : 'text-muted'">{{ p.description }}</p>

            <div class="flex flex-col gap-1">
              <!-- aria-live: screen readers announce the new price after switching. -->
              <p class="m-0 font-display text-4xl font-bold" aria-live="polite">
                {{ price(billing() === 'monthly' ? p.monthly : p.oneTime) }}
                <span class="text-[15px] font-medium" [class]="p.featured ? 'text-[#a9c7ce]' : 'text-subtle'">{{
                  unit()
                }}</span>
              </p>
              <p class="m-0 text-[13px]" [class]="p.featured ? 'text-[#a9c7ce]' : 'text-subtle'">{{ priceNote() }}</p>
            </div>

            <p class="m-0 text-sm font-semibold" [class]="p.featured ? 'text-[#7fd6df]' : 'text-primary'">
              {{ tx().delivery }} {{ p.delivery }}
            </p>

            <ul class="m-0 flex grow list-none flex-col gap-2 p-0 text-[15px]">
              @for (f of p.features; track f) {
                <li class="flex items-start gap-2.5">
                  <span aria-hidden="true" class="font-bold" [class]="p.featured ? 'text-blush' : 'text-berry'">✓</span>
                  <span>{{ f }}</span>
                </li>
              }
            </ul>

            <a
              [href]="tx().contactHref"
              class="rounded-full p-3.5 text-center font-semibold no-underline"
              [class]="p.featured ? 'space-btn' : 'btn-outline'"
            >
              {{ tx().choose }}<span class="sr-only">: {{ p.name }}{{ tx().pkgSuffix }}</span>
            </a>
          </article>
        }
      </div>

      <ul
        class="m-0 grid list-none gap-x-8 gap-y-3 rounded-card bg-primary/10 px-7 py-6 text-sm sm:grid-cols-2 lg:grid-cols-4"
        [attr.aria-label]="tx().termsLabel"
      >
        @for (t of terms(); track t) {
          <li class="flex items-start gap-2.5">
            <span aria-hidden="true" class="font-bold text-primary">✓</span>
            <span>{{ t }}</span>
          </li>
        }
      </ul>

      <div class="flex flex-col gap-4">
        <h3 appReveal class="m-0 text-2xl">{{ tx().addons }}</h3>
        <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          @for (a of addons(); track a.name; let i = $index) {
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
          {{ tx().footnote }}
        </p>
      </div>
    </section>
  `,
  styles: `
    /* Fixed colours (not theme tokens): the card is dark in both themes. */
    .space-card {
      color: #ffffff;
      /* Solid deep-space colour (no gradient); the dots come from the space-dots utility. */
      background-color: #0a1822;
      border: 1px solid #2aa3b3;
      box-shadow: 0 24px 60px -24px #14b8c680;
    }
    /* Planet: a solid teal circle peeking in from the top-right corner. */
    .space-card::before {
      content: '';
      position: absolute;
      top: -56px;
      right: -56px;
      width: 150px;
      height: 150px;
      border-radius: 50%;
      background: #123f4a;
    }
    /* Keep the content above the planet. */
    .space-card > * { position: relative; }
    @media (min-width: 768px) {
      .space-card { transform: translateY(-12px); }
    }

    /* Solid button with crisp edges: no glow, no blur, no filter. */
    .space-btn {
      color: #ffffff;
      background-color: #0e7490;
      transition: background-color 0.2s ease, transform 0.2s ease;
    }
    .space-btn:hover {
      background-color: #0b5f76;
      transform: translateY(-2px);
    }
    .space-btn:active { transform: translateY(0); }

    @media (prefers-reduced-motion: reduce) {
      .space-btn:hover { transform: none; }
    }
  `,
})
export class PackagesSection {
  /** Home page only: link to the detailed /arak page (not shown on /arak itself). */
  readonly detailsLink = input(false, { transform: booleanAttribute });

  /** Page language: the English pages pass lang="en". */
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly tx = computed(() => TEXT[this.lang()]);

  protected readonly packages = computed(() => (this.lang() === 'en' ? packagesEn : packages) as Package[]);
  protected readonly addons = computed<Addon[]>(() => (this.lang() === 'en' ? addonsEn : addons));
  protected readonly billing = signal<BillingMode>('monthly');

  protected readonly billingOptions = computed<{ value: BillingMode; label: string }[]>(() => [
    { value: 'monthly', label: this.tx().monthly },
    { value: 'oneTime', label: this.tx().oneTime },
  ]);

  /** Derived state: recalculated only when `billing` changes. */
  protected readonly terms = computed(() => this.tx().terms[this.billing()]);
  protected readonly unit = computed(() => (this.billing() === 'monthly' ? this.tx().perMonth : this.tx().once));
  protected readonly priceNote = computed(() =>
    this.billing() === 'monthly' ? this.tx().monthlyNote : this.tx().oneTimeNote,
  );

  /** 14900 → "14 900 Ft" (see shared/format.ts). */
  protected readonly price = formatHuf;
}
