import { Component, computed, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RevealDirective } from '../shared/reveal.directive';
import { DESKTOP_SRCSET, PHONE_SRCSET, provideWorkImages, withArticle } from '../shared/work-image';
import works from '../data/works.json';
import worksEn from '../data/works.en.json';
import { Work } from '../models/content';

const TEXT = {
  hu: {
    title: 'Munkáim',
    more: 'Részletesen a munkáimról →',
    moreHref: '/munkaim',
    screenshot: 'Képernyőkép',
    visit: 'Megnézem az élő oldalt →',
    newTab: 'új lapon nyílik',
    altHome: (name: string) => `${withArticle(name)} weboldal kezdőlapja`,
    altPhone: (name: string) => `${withArticle(name)} weboldal telefonon`,
  },
  en: {
    title: 'Work',
    more: 'More about my work →',
    moreHref: '/en/work',
    screenshot: 'Screenshot',
    visit: 'See the live site →',
    newTab: 'opens in a new tab',
    altHome: (name: string) => `Home page of the ${name} website`,
    altPhone: (name: string) => `The ${name} website on a phone`,
  },
};

/**
 * "Munkáim" – references from data/works.json.
 * Each card: a browser frame (address bar shows the live domain), the
 * screenshot if `image` is set (1280×800, in /public/works), and a link to the
 * live site when `url` is set.
 * Detailed case studies live on the /munkaim page (sections/case-studies.ts).
 */
@Component({
  selector: 'app-works',
  imports: [NgOptimizedImage, RevealDirective],
  providers: [provideWorkImages()],
  template: `
    <section [id]="lang() === 'en' ? 'work' : 'munkaim'" class="space-dots bg-band text-[#eaf4f5] [--dots-size:560px_420px]">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 appReveal class="m-0 text-4xl">{{ tx().title }}<span class="text-blush">.</span></h2>
          <a [href]="tx().moreHref" class="font-semibold text-blush underline-offset-4 hover:underline">{{ tx().more }}</a>
        </div>
        <div class="grid gap-8 md:grid-cols-2">
          @for (w of works(); track w.name; let i = $index) {
            <article [appReveal]="i % 2 ? 'right' : 'left'" class="flex flex-col gap-4">
              <!-- Browser frame, with the phone view next to it (not on top, so the screenshot stays visible) -->
              <div class="flex items-end gap-3">
              <div class="min-w-0 flex-1 overflow-hidden rounded-card border border-[#1b5361] bg-[#12404b]">
                <div class="flex h-[30px] items-center gap-1.5 bg-[#1b5361] px-3" aria-hidden="true">
                  <span class="size-[9px] rounded-full bg-[#557078]"></span>
                  <span class="size-[9px] rounded-full bg-[#557078]"></span>
                  <span class="size-[9px] rounded-full bg-[#557078]"></span>
                  @if (w.url) {
                    <span class="ml-3 truncate rounded bg-[#12404b] px-2 py-0.5 text-xs text-[#c5dadf]">{{ host(w.url) }}</span>
                  }
                </div>
                @if (w.image) {
                  <img
                    [ngSrc]="w.image"
                    [ngSrcset]="desktopSrcset"
                    sizes="(min-width: 768px) 383px, 65vw"
                    width="1280"
                    height="800"
                    [alt]="tx().altHome(w.name)"
                    class="block aspect-[16/10] h-auto w-full object-cover object-top"
                  />
                } @else {
                  <div class="grid aspect-[16/10] place-items-center text-sm text-[#8fb3bb]">[{{ tx().screenshot }}: {{ w.name }}]</div>
                }
              </div>

              @if (w.mobileImage) {
                <!-- Phone frame: same site on a 390px-wide screen (390×800 CSS px at 2×), to show it's
                     responsive. ~24% wide makes it about as tall as the browser frame beside it. -->
                <div
                  class="w-[24%] shrink-0 rounded-[18px] border-[3px] border-[#0b2a33] bg-[#0b2a33] p-[3px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)]"
                >
                  <img
                    [ngSrc]="w.mobileImage"
                    [ngSrcset]="phoneSrcset"
                    sizes="(min-width: 768px) 125px, 22vw"
                    width="780"
                    height="1600"
                    [alt]="tx().altPhone(w.name)"
                    class="block h-auto w-full rounded-[14px]"
                  />
                </div>
              }
              </div>

              <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h3 class="m-0 text-[22px]">{{ w.name }}</h3>
                <span class="text-sm text-blush">{{ w.tag }}</span>
              </div>
              <p class="m-0 text-[15px] text-[#c5dadf]">{{ w.text }}</p>

              @if (w.url) {
                <a
                  [href]="w.url"
                  target="_blank"
                  rel="noopener"
                  class="self-start font-semibold text-blush underline-offset-4 hover:underline"
                >
                  {{ tx().visit }}<span class="sr-only"> ({{ w.name }}, {{ tx().newTab }})</span>
                </a>
              }
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class WorksSection {
  protected readonly desktopSrcset = DESKTOP_SRCSET;
  protected readonly phoneSrcset = PHONE_SRCSET;
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly tx = computed(() => TEXT[this.lang()]);
  protected readonly works = computed<Work[]>(() => (this.lang() === 'en' ? worksEn : works));

  /** "https://e-hajmuvek.netlify.app/" → "e-hajmuvek.netlify.app" for the address bar. */
  protected host(url: string): string {
    return new URL(url).hostname;
  }
}
