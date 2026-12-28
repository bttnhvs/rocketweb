import { PageIntro } from '../../shared/page-intro';
import { Component, OnInit, computed, inject, input } from '@angular/core';
import { RevealDirective } from '../../shared/reveal.directive';
import { formatHuf } from '../../shared/format';
import { ProcessSection } from '../../sections/process';
import { ContactSection } from '../../sections/contact';
import { SeoService, breadcrumbSchema, serviceSchema } from '../../core/seo.service';
import audience from '../../data/audience.json';
import packages from '../../data/packages.json';
import { Audience, Package } from '../../models/content';

const ITEMS = audience as Audience[];
const PACKAGES = packages as Package[];

/**
 * Trade sub-pages: /weboldal-fodrasznak, /weboldal-edzonek …
 * One component, the content comes from audience.json by `slug`
 * (route data → input, thanks to withComponentInputBinding()).
 */
@Component({
  selector: 'app-trade',
  imports: [PageIntro, ProcessSection, ContactSection, RevealDirective],
  template: `
    <app-page-intro [eyebrow]="item().title" [title]="item().h1" [intro]="item().intro">
      <div class="mt-2 flex flex-wrap gap-3">
        <a [href]="'/' + item().slug + '#kapcsolat'" class="rounded-full btn-primary px-6 py-4 font-semibold no-underline">Foglalj konzultációt</a>
        <a href="/arak" class="rounded-full btn-outline px-6 py-[15px] font-semibold no-underline">Csomagok és árak</a>
      </div>
    </app-page-intro>

    <section class="bg-soft">
      <div class="mx-auto grid max-w-page gap-12 px-gutter py-section md:grid-cols-2">
        <div class="flex flex-col gap-5">
          <h2 appReveal class="m-0 text-4xl">Mit kapsz az oldallal?</h2>
          <ul class="m-0 flex list-none flex-col gap-3 p-0">
            @for (b of item().benefits; track b; let i = $index) {
              <li class="flex items-start gap-3">
                <span aria-hidden="true" class="font-bold" [class]="i % 2 ? 'text-berry' : 'text-primary'">✓</span>
                <span>{{ b }}</span>
              </li>
            }
          </ul>
        </div>
        <aside appReveal="right" class="flex flex-col gap-4 rounded-card border-2 border-primary bg-surface p-8" aria-labelledby="rec-title">
          <span class="self-start rounded-full bg-berry px-2.5 py-1 text-xs font-semibold text-on-primary">Ezt ajánlom</span>
          <h2 id="rec-title" class="m-0 text-[26px]">{{ pkg().name }} csomag</h2>
          <p class="m-0 text-muted">{{ pkg().description }}</p>
          <p class="m-0 font-display text-4xl font-bold">
            {{ price(pkg().monthly) }} <span class="text-[15px] font-medium text-subtle">/ hó</span>
          </p>
          <p class="m-0 text-[13px] text-subtle">vagy {{ price(pkg().oneTime) }} egyszeri díjjal · átfutás: {{ pkg().delivery }}</p>
          <a href="/arak" class="font-semibold text-primary">Összes csomag összehasonlítása →</a>
        </aside>
      </div>
    </section>

    <app-process />

    <nav aria-label="További szakmák" class="mx-auto flex max-w-page flex-wrap gap-3 px-gutter pb-16">
      @for (other of others(); track other.slug) {
        <a [href]="'/' + other.slug" class="rounded-full bg-soft px-4 py-2 text-sm font-semibold text-primary no-underline transition hover:bg-primary hover:text-on-primary">{{ other.link }}</a>
      }
    </nav>

    <app-contact />
  `,
})
export class Trade implements OnInit {
  private readonly seo = inject(SeoService);

  /** From the route's `data: { slug }`. */
  readonly slug = input.required<string>();

  protected readonly item = computed(() => ITEMS.find((a) => a.slug === this.slug()) ?? ITEMS[0]);
  protected readonly pkg = computed(() => PACKAGES.find((p) => p.id === this.item().packageId) ?? PACKAGES[0]);
  protected readonly others = computed(() => ITEMS.filter((a) => a.slug !== this.slug()));

  /** Route inputs are available from ngOnInit on (not yet in the constructor). */
  ngOnInit(): void {
    const item = this.item();
    const path = '/' + item.slug;
    this.seo.set({
      title: `${item.link} fix áron – RocketWeb`,
      description: item.metaDescription,
      path,
      jsonLd: [
        serviceSchema({ name: item.link, description: item.metaDescription, path, monthly: this.pkg().monthly, lang: 'hu' }),
        breadcrumbSchema([
          { name: 'RocketWeb', path: '/' },
          { name: item.link, path },
        ]),
      ],
    });
  }

  protected readonly price = formatHuf;
}
