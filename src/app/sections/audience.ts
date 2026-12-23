import { Component, computed, input, signal } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import audience from '../data/audience.json';
import audienceEn from '../data/audience.en.json';
import { Audience } from '../models/content';

const DEFAULT_THEME = { color: '#3fd0c4', icon: 'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z' };

/** The colours of "Az utam" on /rolam (teal, blush, light teal), rotated so neighbours differ. */
const THEMES: Record<string, { color: string; icon: string }> = {
  // scissors
  'weboldal-fodrasznak': { color: '#3fd0c4', icon: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.1 7.9 20 20M8.1 16.1 20 4' },
  // dumbbell
  'weboldal-edzonek': { color: '#f4b6cc', icon: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12' },
  // hammer
  'weboldal-szakiparosnak': { color: '#7fd6df', icon: 'M14 4l6 6-3 3-6-6ZM11 7 3 15l3 3 8-8M15 3l2-1 5 5-1 2' },
  // yarn ball + needle
  'weboldal-kezmuvesnek': { color: '#3fd0c4', icon: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM5 9c4 0 8 3 10 10M8 5c3 2 6 7 6 15M19 15c-4-1-9-1-14 2' },
  // coffee cup
  'weboldal-etteremnek': { color: '#f4b6cc', icon: 'M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3' },
  // bed
  'weboldal-szallashelynek': { color: '#7fd6df', icon: 'M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 11.5a1.5 1.5 0 1 0 0-.01' },
  // heart
  'weboldal-terapeutanak': { color: '#3fd0c4', icon: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10ZM8 11h2l1-2 2 4 1-2h2' },
  // briefcase
  'weboldal-tanacsadonak': { color: '#f4b6cc', icon: 'M3 8h18v11H3ZM9 8V5h6v3M3 13h18' },
  // book
  'weboldal-tanarnak': { color: '#7fd6df', icon: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2ZM4 21V5M8 7h7' },
  // camera
  'weboldal-fotosnak': { color: '#3fd0c4', icon: 'M3 8h4l2-3h6l2 3h4v11H3ZM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z' },
  // wrench
  'weboldal-autoszerviznek': { color: '#f4b6cc', icon: 'M15 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-5Z' },
  // party balloon
  'weboldal-rendezvenyszervezonek': { color: '#7fd6df', icon: 'M12 15c3 0 5-3 5-6.5A5 5 0 0 0 7 8.5C7 12 9 15 12 15ZM12 15l-1 2h2ZM12 17c0 2-2 2-2 4' },
};

const TEXT = {
  hu: {
    title: 'Kinek szól?',
    subtitle: (n: number) => `${n} szakma, és még sok más – ha a tiéd nincs köztük, az se baj.`,
    play: 'Görgetés indítása',
    pause: 'Görgetés megállítása',
    listLabel: 'Szakmák, akiknek weboldalt készítek',
    base: '/',
  },
  en: {
    title: 'Who is it for?',
    subtitle: (n: number) => `${n} trades and many more – if yours is not among them, that is fine too.`,
    play: 'Start scrolling',
    pause: 'Stop scrolling',
    listLabel: 'Trades I build websites for',
    base: '/en/',
  },
};

/**
 * "Kinek szól?" – an endless, slowly scrolling row (marquee) of audience cards.
 * How it works: the list is rendered twice in one track and the track moves by
 * -50% in a CSS animation, so when the first copy has scrolled out the second one
 * is exactly in its place and the loop restarts invisibly. Only the first copy is
 * visible to screen readers / keyboard; the copy is aria-hidden and not focusable.
 * Accessibility: pauses on hover and keyboard focus, has a pause button (moving
 * content longer than 5 s needs one), and with prefers-reduced-motion it becomes
 * a static wrapping grid.
 */
@Component({
  selector: 'app-audience',
  imports: [RevealDirective],
  template: `
    <!-- Same look as "Az utam" on /rolam: dark band with star dots, translucent petrol cards. -->
    <section class="space-dots bg-band py-10 text-[#eaf4f5] [--dots-size:560px_420px] md:py-14">
      <div class="mx-auto flex max-w-page flex-col gap-8 px-gutter pt-section">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="flex flex-col gap-2">
            <h2 appReveal class="m-0 text-4xl">{{ tx().title }}</h2>
            <p appReveal class="m-0 text-[#c5dadf] delay-120">{{ tx().subtitle(items().length) }}</p>
          </div>
          <button
            type="button"
            class="grid size-11 place-items-center rounded-full border border-[#1b5361] bg-[#0f3540] text-[#eaf4f5] transition-colors hover:border-[#3fd0c4] motion-reduce:hidden"
            [attr.aria-label]="paused() ? tx().play : tx().pause"
            [attr.aria-pressed]="paused()"
            (click)="paused.set(!paused())"
          >
            @if (paused()) {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8Z" /></svg>
            } @else {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
            }
          </button>
        </div>
      </div>

      <!-- The row runs only inside the content width (max-w-page), with soft faded edges. -->
      <div class="mx-auto max-w-page px-gutter pt-8 pb-section">
      <div class="marquee overflow-hidden" [class.paused]="paused()">
        <div class="track">
          @for (copy of [0, 1]; track copy) {
            <ul class="m-0 flex list-none gap-5 p-0 pr-5" [attr.aria-hidden]="copy === 1 ? 'true' : null" [attr.aria-label]="copy === 0 ? tx().listLabel : null">
              @for (item of items(); track item.slug; let i = $index) {
                <li class="w-[280px] shrink-0">
                  <a
                    [href]="tx().base + item.slug"
                    [attr.tabindex]="copy === 1 ? -1 : null"
                    class="tile relative flex h-full flex-col gap-2 overflow-hidden rounded-card p-7 pt-24 no-underline transition-transform hover:-translate-y-1"
                    [style.--c]="theme(item.huSlug ?? item.slug).color"
                  >
                    <!-- Planet with the trade's icon (decorative) -->
                    <span aria-hidden="true" class="planet">
                      <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path [attr.d]="theme(item.huSlug ?? item.slug).icon" />
                      </svg>
                    </span>
                    <span aria-hidden="true" class="ring"></span>
                    <span class="font-display text-xl font-semibold text-white">{{ item.title }}</span>
                    <span class="text-[15px] text-[#c5dadf]">{{ item.text }}</span>
                    <span class="mt-auto pt-2 text-sm font-semibold text-(--c)">{{ item.link }} →</span>
                  </a>
                </li>
              }
            </ul>
          }
        </div>
      </div>
      </div>
    </section>
  `,
  styles: `
    /* Card like "Az utam": translucent petrol on the dotted band, so the stars show through. */
    .tile {
      background-color: rgb(15 53 64 / 0.7);
      border: 1px solid #1b5361;
    }
    .tile > * { position: relative; }
    .planet {
      position: absolute !important;
      top: -18px;
      right: -18px;
      display: grid;
      place-items: center;
      width: 112px;
      height: 112px;
      padding: 18px 18px 0 0;
      border-radius: 50%;
      /* Outline only: coloured ring and icon, no fill. */
      border: 2px solid var(--c);
      color: var(--c);
      background: transparent;
    }
    .ring {
      position: absolute !important;
      top: 34px;
      right: -30px;
      width: 150px;
      height: 26px;
      border: 2px solid color-mix(in srgb, var(--c) 55%, #ffffff);
      border-radius: 50%;
      transform: rotate(-18deg);
      opacity: 0.6;
    }
    .marquee {
      /* Fade the cards in and out at the two ends. */
      mask-image: linear-gradient(to right, transparent, #000 48px, #000 calc(100% - 48px), transparent);
    }
    .track {
      display: flex;
      width: max-content;
      padding-top: 4px; /* room for the hover lift */
      animation: marquee 70s linear infinite;
    }
    /* Pause on hover, on keyboard focus inside, and with the button. */
    .marquee:hover .track,
    .marquee:focus-within .track,
    .marquee.paused .track {
      animation-play-state: paused;
    }
    @keyframes marquee {
      to { transform: translateX(-50%); }
    }
    /* No motion wanted: a normal wrapping grid, without the duplicate copy. */
    @media (prefers-reduced-motion: reduce) {
      .marquee { mask-image: none; }
      .track {
        animation: none;
        width: auto;
      }
      .track > ul { flex-wrap: wrap; padding-right: 0; }
      .track > ul[aria-hidden] { display: none; }
    }
  `,
})
export class AudienceSection {
  /** Colour and icon (24×24 stroke path) per trade; unknown slugs fall back to the default. */
  protected theme(slug: string): { color: string; icon: string } {
    return THEMES[slug] ?? DEFAULT_THEME;
  }

  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly tx = computed(() => TEXT[this.lang()]);
  protected readonly items = computed(() => (this.lang() === 'en' ? audienceEn : audience) as Audience[]);
  protected readonly paused = signal(false);
}
