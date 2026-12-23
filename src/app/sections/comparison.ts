import { Component, computed, input } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import comparison from '../data/comparison.json';
import comparisonEn from '../data/comparison.en.json';
import packages from '../data/packages.json';
import packagesEn from '../data/packages.en.json';
import { ComparisonGroup, Package } from '../models/content';
import { formatHuf } from '../shared/format';

const TEXT = {
  hu: {
    title: 'Részletes összehasonlítás',
    intro: 'Mit kapsz pontosan az egyes csomagokban – egy táblázatban.',
    caption: 'A Start, Üzleti és Pro csomag összehasonlítása',
    popular: 'Legnépszerűbb',
    perMonth: '/hó',
    yes: 'Benne van',
    no: 'Nincs benne',
    note: 'Egyszeri díjnál a tárhely, SSL és frissítés: + 19 000 Ft/év üzemeltetés.',
  },
  en: {
    title: 'Detailed comparison',
    intro: 'Exactly what you get in each package – in one table.',
    caption: 'Comparison of the Start, Business and Pro packages',
    popular: 'Most popular',
    perMonth: '/month',
    yes: 'Included',
    no: 'Not included',
    note: 'With a one-off payment, hosting, SSL and updates cost 19,000 HUF a year.',
  },
};

/**
 * Detailed package comparison for the /arak page (data/comparison.json).
 * A real <table>: screen readers announce the package (column header) and the
 * feature (row header) for every cell. On narrow screens it scrolls sideways.
 */
@Component({
  selector: 'app-comparison',
  imports: [RevealDirective],
  template: `
    <section class="mx-auto flex max-w-page flex-col gap-8 px-gutter py-section">
      <div class="flex flex-col gap-3">
        <h2 appReveal class="m-0 text-4xl">{{ tx().title }}</h2>
        <p appReveal class="m-0 max-w-[640px] text-muted delay-120">{{ tx().intro }}</p>
      </div>

      <div appReveal class="overflow-x-auto rounded-card border border-line bg-surface">
        <table class="w-full min-w-[640px] border-collapse text-[15px]">
          <caption class="sr-only">{{ tx().caption }}</caption>
          <thead>
            <tr>
              <td class="w-[40%] p-5"></td>
              @for (p of packages(); track p.id) {
                <th scope="col" class="p-5 text-center align-bottom" [class]="p.featured ? 'bg-[#0a1822] text-white' : ''">
                  @if (p.featured) {
                    <span class="mb-2 inline-block rounded-md bg-[#9d174d] px-2 py-0.5 text-[11px] font-bold text-white">{{ tx().popular }}</span>
                  }
                  <span class="block font-display text-xl">{{ p.name }}</span>
                  <span class="block text-sm font-normal" [class]="p.featured ? 'text-[#a9c7ce]' : 'text-subtle'">
                    {{ price(p.monthly) }}{{ tx().perMonth }} · {{ price(p.oneTime) }}
                  </span>
                </th>
              }
            </tr>
          </thead>

          @for (g of groups(); track g.title) {
            <tbody>
              <tr>
                <th scope="colgroup" colspan="4" class="bg-soft px-5 py-3 text-left text-xs font-bold tracking-[0.12em] text-primary uppercase">
                  {{ g.title }}
                </th>
              </tr>
              @for (r of g.rows; track r.label) {
                <tr class="border-t border-line">
                  <th scope="row" class="px-5 py-3.5 text-left font-normal">{{ r.label }}</th>
                  @for (v of r.values; track $index) {
                    <td class="px-5 py-3.5 text-center" [class]="packages()[$index].featured ? 'bg-[#0a1822]/[0.04] dark:bg-white/[0.04]' : ''">
                      @if (v === true) {
                        <span aria-hidden="true" class="font-bold text-berry">✓</span><span class="sr-only">{{ tx().yes }}</span>
                      } @else if (v === false) {
                        <span aria-hidden="true" class="text-subtle">–</span><span class="sr-only">{{ tx().no }}</span>
                      } @else {
                        <span class="font-semibold">{{ v }}</span>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          }
        </table>
      </div>
      <p class="m-0 text-[13px] text-subtle">
        {{ tx().note }}
      </p>
    </section>
  `,
})
export class ComparisonSection {
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly tx = computed(() => TEXT[this.lang()]);
  protected readonly groups = computed<ComparisonGroup[]>(() => (this.lang() === 'en' ? comparisonEn : comparison));
  protected readonly packages = computed(() => (this.lang() === 'en' ? packagesEn : packages) as Package[]);
  protected readonly price = formatHuf;
}
