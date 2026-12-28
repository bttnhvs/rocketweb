import { Component, computed, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RevealDirective } from '../shared/reveal.directive';
import { DESKTOP_SRCSET, PHONE_SRCSET, provideWorkImages, withArticle } from '../shared/work-image';
import works from '../data/works.json';
import worksEn from '../data/works.en.json';
import slugs from '../data/slugs.json';
import { Work } from '../models/content';

/** Dots of the decorative quarter-circle arc in the card's top-right corner. */
const ARC_DOTS = Array.from({ length: 7 }, (_, i) => {
  const angle = (Math.PI / 2) * (i / 6); // 0 → 90°
  return { x: 120 - 92 * Math.cos(angle), y: 92 * Math.sin(angle) };
});

const TEXT = {
  hu: {
    eyebrow: 'Esettanulmány',
    features: 'Funkciók',
    read: 'Esettanulmány →',
    visit: 'Megnézem az oldalt ↗',
    newTab: 'új lapon nyílik',
    altDesktop: (name: string) => `${withArticle(name)} weboldal kezdőlapja`,
    altPhone: (name: string) => `${withArticle(name)} weboldal telefonon`,
  },
  en: {
    eyebrow: 'Case study',
    features: 'Features',
    read: 'Read the case study →',
    visit: 'Visit the site ↗',
    newTab: 'opens in a new tab',
    altDesktop: (name: string) => `The ${name} website home page`,
    altPhone: (name: string) => `The ${name} website on a phone`,
  },
};

/**
 * Case-study cards for the /munkaim page – one per reference (data/works.json).
 * Left: browser frame with the desktop screenshot and a phone frame slightly
 * overlapping its right edge. Right: eyebrow, title (last word coloured), text,
 * feature chips, links to the full case study (pages/case-study) and the live site. Every second card is mirrored on wide screens.
 */
@Component({
  selector: 'app-case-studies',
  imports: [NgOptimizedImage, RevealDirective],
  providers: [provideWorkImages()],
  template: `
    <section class="bg-soft">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        @for (w of works(); track w.name; let i = $index) {
          <article
            [appReveal]="i % 2 ? 'right' : 'left'"
            class="relative grid items-center gap-10 overflow-hidden rounded-card border border-line bg-surface p-6 sm:p-10 md:gap-14 lg:p-12"
            [class]="i % 2 ? 'md:grid-cols-[1fr_1.15fr]' : 'md:grid-cols-[1.15fr_1fr]'"
          >
            <!-- Decorations (purely visual) -->
            <span aria-hidden="true" class="absolute -bottom-24 size-64 rounded-full bg-soft" [class]="i % 2 ? '-right-20' : '-left-20'"></span>
            <!-- Dotted arc in the top right corner: on mirrored cards that is the mockup's side, so it never runs into the text. -->
            <svg
              aria-hidden="true"
              class="absolute top-0 right-0 hidden h-[120px] w-[120px] text-[#3fd0c4] sm:block"
              viewBox="0 0 120 120"
            >
              @for (d of arcDots; track $index) {
                <circle [attr.cx]="d.x" [attr.cy]="d.y" r="4.5" fill="currentColor" />
              }
            </svg>

            <!-- Mockup: browser + phone -->
            <div class="relative pb-8" [class]="i % 2 ? 'md:order-2' : ''">
              <div class="w-[86%] overflow-hidden rounded-xl border border-line bg-surface shadow-[0_24px_50px_-20px_rgba(11,42,51,0.35)]">
                <div class="flex h-6 items-center gap-1.5 bg-soft px-3" aria-hidden="true">
                  <span class="size-2 rounded-full bg-line-strong"></span>
                  <span class="size-2 rounded-full bg-line-strong"></span>
                  <span class="size-2 rounded-full bg-line-strong"></span>
                </div>
                @if (w.image) {
                  <img
                    [ngSrc]="w.image"
                    [ngSrcset]="desktopSrcset"
                    sizes="(min-width: 1024px) 423px, (min-width: 768px) 34vw, 65vw"
                    [priority]="i === 0"
                    width="1280"
                    height="800"
                    [alt]="tx().altDesktop(w.name)"
                    class="block aspect-[16/10] h-auto w-full object-cover object-top"
                  />
                } @else {
                  <div class="grid aspect-[16/10] place-items-center text-sm text-subtle">[Képernyőkép: {{ w.name }}]</div>
                }
              </div>

              @if (w.mobileImage) {
                <!-- Phone: 390×800 CSS px screenshot at 2×; only the browser's right edge is covered. -->
                <div class="absolute right-0 bottom-0 w-[24%] rounded-[20px] border-[5px] border-[#0b2a33] bg-[#0b2a33] shadow-[0_20px_40px_-14px_rgba(11,42,51,0.55)]">
                  <img
                    [ngSrc]="w.mobileImage"
                    [ngSrcset]="phoneSrcset"
                    sizes="(min-width: 768px) 118px, 22vw"
                    width="780"
                    height="1600"
                    [alt]="tx().altPhone(w.name)"
                    class="block h-auto w-full rounded-[15px]"
                  />
                </div>
              }
              <span aria-hidden="true" class="absolute -bottom-1 left-[52%] size-5 rotate-45 rounded-[3px] bg-primary"></span>
            </div>

            <!-- Text -->
            <div class="relative flex flex-col gap-5">
              <p class="m-0 flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-berry uppercase">
                <span aria-hidden="true" class="h-1.5 w-8 rounded-full bg-[#3fd0c4]"></span>
                {{ tx().eyebrow }}
              </p>
              <div class="flex flex-col gap-1.5">
                <h2 class="m-0 text-4xl leading-tight">
                  {{ head(w.name) }} <span class="text-primary">{{ last(w.name) }}</span>
                </h2>
                <p class="m-0 text-sm text-subtle">{{ w.tag }}</p>
              </div>
              <p class="m-0 text-[15px] leading-relaxed text-muted">{{ w.text }}</p>

              @if (w.features?.length) {
                <ul class="m-0 flex list-none flex-wrap gap-2 p-0" [attr.aria-label]="tx().features">
                  @for (f of w.features; track f) {
                    <li class="rounded-md bg-soft px-3 py-1.5 text-sm font-semibold text-primary">{{ f }}</li>
                  }
                </ul>
              }

              <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
              <a [href]="studyHref(i)" class="rounded-full btn-primary px-5 py-3 text-[15px] font-semibold no-underline">
                {{ tx().read }}<span class="sr-only"> ({{ w.name }})</span>
              </a>
              @if (w.url) {
                <a
                  [href]="w.url"
                  target="_blank"
                  rel="noopener"
                  class="font-semibold text-primary no-underline underline-offset-4 hover:underline"
                >
                  {{ tx().visit }}<span class="sr-only"> ({{ w.name }}, {{ tx().newTab }})</span>
                </a>
              }
              </div>
            </div>
          </article>
        }
      </div>
    </section>
  `,
})
export class CaseStudiesSection {
  protected readonly desktopSrcset = DESKTOP_SRCSET;
  protected readonly phoneSrcset = PHONE_SRCSET;
  /** Page language: /en/work passes lang="en". */
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly works = computed<Work[]>(() => (this.lang() === 'en' ? worksEn : works));
  protected readonly tx = computed(() => TEXT[this.lang()]);
  protected readonly arcDots = ARC_DOTS;

  /** The case studies are in the same order as works.json. */
  protected studyHref(index: number): string {
    return this.lang() === 'en' ? '/en/work/' + slugs.caseStudiesEn[index].slug : '/munkaim/' + slugs.caseStudies[index];
  }

  /** "Endrődy Hajművek" → "Endrődy" (the part in normal colour). */
  protected head(name: string): string {
    return name.slice(0, name.lastIndexOf(' ') + 1).trim();
  }

  /** "Endrődy Hajművek" → "Hajművek" (the coloured last word). */
  protected last(name: string): string {
    return name.slice(name.lastIndexOf(' ') + 1);
  }
}
