import { Component, OnInit, computed, inject, input } from '@angular/core';
import { PageIntro } from '../../shared/page-intro';
import { RevealDirective } from '../../shared/reveal.directive';
import { formatHuf } from '../../shared/format';
import { ProcessSection } from '../../sections/process';
import { SeoService, breadcrumbSchema, serviceSchema } from '../../core/seo.service';
import audienceEn from '../../data/audience.en.json';
import packagesEn from '../../data/packages.en.json';
import { Audience, Package } from '../../models/content';
import { ContactSection } from '../../sections/contact';

const ITEMS = audienceEn as Audience[];
const PACKAGES = packagesEn as Package[];

/**
 * English trade pages: /en/website-for-hairdressers … – the pairs of the
 * Hungarian trade pages (huSlug in audience.en.json). Same layout as Trade.
 */
@Component({
  selector: 'app-en-trade',
  imports: [PageIntro, ProcessSection, ContactSection, RevealDirective],
  template: `
    <app-page-intro [eyebrow]="item().title" [title]="item().h1" [intro]="item().intro">
      <div class="mt-2 flex flex-wrap gap-3">
        <a href="/en/contact" class="rounded-full btn-primary px-6 py-4 font-semibold no-underline">Book a free call</a>
        <a href="/en/pricing" class="rounded-full btn-outline px-6 py-[15px] font-semibold no-underline">Packages &amp; prices</a>
      </div>
    </app-page-intro>

    <section class="bg-soft">
      <div class="mx-auto grid max-w-page gap-12 px-gutter py-section md:grid-cols-2">
        <div class="flex flex-col gap-5">
          <h2 appReveal class="m-0 text-4xl">What you get</h2>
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
          <span class="self-start rounded-full bg-berry px-2.5 py-1 text-xs font-semibold text-on-primary">My recommendation</span>
          <h2 id="rec-title" class="m-0 text-[26px]">{{ pkg().name }} package</h2>
          <p class="m-0 text-muted">{{ pkg().description }}</p>
          <p class="m-0 font-display text-4xl font-bold">
            {{ price(pkg().monthly) }} <span class="text-[15px] font-medium text-subtle">/ month</span>
          </p>
          <p class="m-0 text-[13px] text-subtle">or {{ price(pkg().oneTime) }} one-off · delivery: {{ pkg().delivery }}</p>
          <a href="/en/pricing" class="font-semibold text-primary">Compare all packages →</a>
        </aside>
      </div>
    </section>

    <app-process lang="en" />

    <nav aria-label="Other trades" class="mx-auto flex max-w-page flex-wrap gap-3 px-gutter pb-16">
      @for (other of others(); track other.slug) {
        <a [href]="'/en/' + other.slug" class="rounded-full bg-soft px-4 py-2 text-sm font-semibold text-primary no-underline transition hover:bg-primary hover:text-on-primary">{{ other.link }}</a>
      }
    </nav>

    <app-contact lang="en" />
  `,
})
export class EnTrade implements OnInit {
  private readonly seo = inject(SeoService);

  /** From the route's `data: { slug }` (the English slug). */
  readonly slug = input.required<string>();

  protected readonly item = computed(() => ITEMS.find((a) => a.slug === this.slug()) ?? ITEMS[0]);
  protected readonly pkg = computed(() => PACKAGES.find((p) => p.id === this.item().packageId) ?? PACKAGES[0]);
  protected readonly others = computed(() => ITEMS.filter((a) => a.slug !== this.slug()));

  ngOnInit(): void {
    const item = this.item();
    const path = '/en/' + item.slug;
    this.seo.set({
      title: `${item.link}, fixed price – RocketWeb`,
      description: item.metaDescription,
      path,
      jsonLd: [
        serviceSchema({ name: item.link, description: item.metaDescription, path, monthly: this.pkg().monthly, lang: 'en' }),
        breadcrumbSchema([
          { name: 'RocketWeb', path: '/en' },
          { name: item.link, path },
        ]),
      ],
    });
  }

  protected readonly price = formatHuf;
}
