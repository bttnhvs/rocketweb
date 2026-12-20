import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import comparison from '../data/comparison.json';
import packages from '../data/packages.json';
import { ComparisonGroup, Package } from '../models/content';
import { formatHuf } from '../shared/format';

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
        <h2 appReveal class="m-0 text-4xl">Részletes összehasonlítás</h2>
        <p class="m-0 max-w-[640px] text-muted">Mit kapsz pontosan az egyes csomagokban – egy táblázatban.</p>
      </div>

      <div appReveal class="overflow-x-auto rounded-card border border-line bg-surface">
        <table class="w-full min-w-[640px] border-collapse text-[15px]">
          <caption class="sr-only">A Start, Üzleti és Pro csomag összehasonlítása</caption>
          <thead>
            <tr>
              <td class="w-[40%] p-5"></td>
              @for (p of packages; track p.id) {
                <th scope="col" class="p-5 text-center align-bottom" [class]="p.featured ? 'bg-[#0a1822] text-white' : ''">
                  @if (p.featured) {
                    <span class="mb-2 inline-block rounded-md bg-[#facc15] px-2 py-0.5 text-[11px] font-bold text-[#0b2a33]">Legnépszerűbb</span>
                  }
                  <span class="block font-display text-xl">{{ p.name }}</span>
                  <span class="block text-sm font-normal" [class]="p.featured ? 'text-[#a9c7ce]' : 'text-subtle'">
                    {{ price(p.monthly) }}/hó · {{ price(p.oneTime) }}
                  </span>
                </th>
              }
            </tr>
          </thead>

          @for (g of groups; track g.title) {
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
                    <td class="px-5 py-3.5 text-center" [class]="packages[$index].featured ? 'bg-[#0a1822]/[0.04] dark:bg-white/[0.04]' : ''">
                      @if (v === true) {
                        <span aria-hidden="true" class="font-bold text-berry">✓</span><span class="sr-only">Benne van</span>
                      } @else if (v === false) {
                        <span aria-hidden="true" class="text-subtle">–</span><span class="sr-only">Nincs benne</span>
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
        Egyszeri díjnál a tárhely, SSL és frissítés: + 19 000 Ft/év üzemeltetés.
      </p>
    </section>
  `,
})
export class ComparisonSection {
  protected readonly groups: ComparisonGroup[] = comparison;
  protected readonly packages = packages as Package[];
  protected readonly price = formatHuf;
}
