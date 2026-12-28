import { NgOptimizedImage } from '@angular/common';
import { Component, OnInit, computed, inject, input } from '@angular/core';
import { SeoService, breadcrumbSchema } from '../../core/seo.service';
import caseStudies from '../../data/case-studies.json';
import caseStudiesEn from '../../data/case-studies.en.json';
import works from '../../data/works.json';
import worksEn from '../../data/works.en.json';
import { CaseStudy, Work } from '../../models/content';
import { ContactSection } from '../../sections/contact';
import { PageIntro } from '../../shared/page-intro';
import { RevealDirective } from '../../shared/reveal.directive';
import { DESKTOP_SRCSET, PHONE_SRCSET, provideWorkImages, withArticle } from '../../shared/work-image';

const CONTENT = {
  hu: {
    studies: caseStudies as CaseStudy[],
    works: works as Work[],
    home: '/',
    base: '/munkaim',
    baseName: 'Munkáim',
    eyebrow: 'Esettanulmány',
    facts: 'Röviden',
    task: 'A feladat',
    solution: 'A megoldás',
    design: 'A megjelenés',
    tech: 'A háttérben',
    visit: 'Megnézem az oldalt ↗',
    newTab: 'új lapon nyílik',
    back: '← Összes munkám',
    next: 'A másik esettanulmány',
    altDesktop: (name: string) => `${withArticle(name)} weboldal kezdőlapja`,
    altPhone: (name: string) => `${withArticle(name)} weboldal telefonon`,
  },
  en: {
    studies: caseStudiesEn as CaseStudy[],
    works: worksEn as Work[],
    home: '/en',
    base: '/en/work',
    baseName: 'My work',
    eyebrow: 'Case study',
    facts: 'In short',
    task: 'The task',
    solution: 'The solution',
    design: 'The look',
    tech: 'Behind the scenes',
    visit: 'Visit the site ↗',
    newTab: 'opens in a new tab',
    back: '← All my work',
    next: 'The other case study',
    altDesktop: (name: string) => `The ${name} website home page`,
    altPhone: (name: string) => `The ${name} website on a phone`,
  },
};

/**
 * /munkaim/:slug and /en/work/:slug – how one reference was made: task, solution, look, technology.
 * The text comes from case-studies(.en).json; the screenshots and the live link from works(.en).json
 * (`work` is the index there). Only facts that can be checked on the site or in its code: no
 * invented results or client quotes.
 */
@Component({
  selector: 'app-case-study',
  imports: [NgOptimizedImage, PageIntro, RevealDirective, ContactSection],
  providers: [provideWorkImages()],
  template: `
    <app-page-intro [eyebrow]="t().eyebrow" [title]="study().title" [intro]="study().intro">
      <div class="mt-2 flex flex-wrap gap-3">
        <a [href]="work().url" target="_blank" rel="noopener" class="rounded-full btn-primary px-6 py-3.5 font-semibold no-underline">
          {{ t().visit }}<span class="sr-only"> ({{ work().name }}, {{ t().newTab }})</span>
        </a>
        <a [href]="t().base" class="rounded-full btn-outline px-6 py-[13px] font-semibold no-underline">{{ t().back }}</a>
      </div>
    </app-page-intro>

    <section class="bg-soft">
      <div class="mx-auto grid max-w-page items-center gap-10 px-gutter py-section lg:grid-cols-[1.6fr_1fr] lg:gap-14">
        <div class="flex items-end gap-3 sm:gap-5">
          <img
            [ngSrc]="work().image!"
            [ngSrcset]="desktopSrcset"
            sizes="(min-width: 1024px) 461px, 66vw"
            priority
            width="1280"
            height="800"
            [alt]="t().altDesktop(work().name)"
            class="block h-auto min-w-0 flex-1 rounded-xl border border-line"
          />
          <img
            [ngSrc]="work().mobileImage!"
            [ngSrcset]="phoneSrcset"
            sizes="(min-width: 1024px) 144px, 22vw"
            width="780"
            height="1600"
            [alt]="t().altPhone(work().name)"
            class="block h-auto w-[23%] shrink-0 rounded-[14px] border-[3px] border-[#0b2a33] sm:rounded-[20px]"
          />
        </div>
        <dl class="m-0 flex flex-col gap-4" [attr.aria-label]="t().facts">
          @for (f of study().facts; track f.label) {
            <div class="border-b border-line-strong pb-3">
              <dt class="text-xs font-bold tracking-[0.12em] text-subtle uppercase">{{ f.label }}</dt>
              <dd class="m-0 mt-1 font-semibold">{{ f.value }}</dd>
            </div>
          }
        </dl>
      </div>
    </section>

    <div class="mx-auto flex max-w-page flex-col gap-14 px-gutter py-section">
      <section class="grid gap-5 lg:grid-cols-[1fr_2fr] lg:gap-14">
        <h2 appReveal class="m-0 text-4xl">{{ t().task }}<span class="text-berry" aria-hidden="true">.</span></h2>
        <div class="flex max-w-[680px] flex-col gap-4 text-[19px] text-muted">
          @for (p of study().task; track p) { <p class="m-0">{{ p }}</p> }
        </div>
      </section>

      <section class="flex flex-col gap-8">
        <h2 appReveal class="m-0 text-4xl">{{ t().solution }}<span class="text-berry" aria-hidden="true">.</span></h2>
        <ol class="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
          @for (s of study().solution; track s.title; let i = $index) {
            <li appReveal class="flex gap-4 rounded-card border border-line bg-surface p-6 sm:p-7 md:even:delay-120">
              <span aria-hidden="true" class="grid size-10 shrink-0 place-items-center rounded-full font-display font-bold"
                    [class]="i % 2 ? 'bg-berry text-on-primary' : 'bg-primary text-on-primary'">{{ i + 1 }}</span>
              <div class="flex flex-col gap-2">
                <h3 class="m-0 text-[22px]">{{ s.title }}</h3>
                <p class="m-0 text-muted">{{ s.text }}</p>
              </div>
            </li>
          }
        </ol>
      </section>

      <section class="grid gap-5 lg:grid-cols-[1fr_2fr] lg:gap-14">
        <h2 appReveal class="m-0 text-4xl">{{ t().design }}<span class="text-berry" aria-hidden="true">.</span></h2>
        <p class="m-0 max-w-[680px] text-[19px] text-muted">{{ study().design }}</p>
      </section>

      <section class="grid gap-5 lg:grid-cols-[1fr_2fr] lg:gap-14">
        <h2 appReveal class="m-0 text-4xl">{{ t().tech }}<span class="text-berry" aria-hidden="true">.</span></h2>
        <ul class="m-0 flex max-w-[680px] list-none flex-col gap-4 p-0 text-muted">
          @for (p of study().tech; track p) {
            <li class="flex gap-3"><span aria-hidden="true" class="font-bold text-primary">✓</span><span>{{ p }}</span></li>
          }
        </ul>
      </section>

      <a [href]="t().base + '/' + next().slug" class="flex items-center justify-between gap-4 rounded-card border border-line bg-surface p-6 text-text no-underline hover:text-primary">
        <span class="flex flex-col gap-1">
          <span class="text-xs font-bold tracking-[0.12em] text-subtle uppercase">{{ t().next }}</span>
          <span class="font-display text-xl font-semibold">{{ next().title }}</span>
        </span>
        <span aria-hidden="true" class="text-2xl text-primary">→</span>
      </a>
    </div>

    <app-contact [lang]="isEn() ? 'en' : 'hu'" />
  `,
})
export class CaseStudyPage implements OnInit {
  protected readonly desktopSrcset = DESKTOP_SRCSET;
  protected readonly phoneSrcset = PHONE_SRCSET;
  /** From the route's `data: { slug, lang }`; a missing `lang` arrives as undefined and means Hungarian. */
  readonly slug = input.required<string>();
  readonly lang = input<'hu' | 'en'>();

  protected readonly isEn = computed(() => this.lang() === 'en');
  protected readonly t = computed(() => CONTENT[this.isEn() ? 'en' : 'hu']);
  protected readonly study = computed(() => this.t().studies.find((s) => s.slug === this.slug()) ?? this.t().studies[0]);
  protected readonly work = computed(() => this.t().works[this.study().work]);
  protected readonly next = computed(() => {
    const studies = this.t().studies;
    return studies[(studies.indexOf(this.study()) + 1) % studies.length];
  });
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    const t = this.t();
    const study = this.study();
    const path = `${t.base}/${study.slug}`;
    this.seo.set({
      title: `${study.seoTitle} – RocketWeb`,
      description: study.description,
      path,
      jsonLd: [
        breadcrumbSchema([
          { name: 'RocketWeb', path: t.home },
          { name: t.baseName, path: t.base },
          { name: study.title, path },
        ]),
      ],
    });
  }
}
