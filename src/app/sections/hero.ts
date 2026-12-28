import { Component, computed, input } from '@angular/core';
import { SITE } from '../core/site';

const TEXT = {
  hu: {
    eyebrow: 'Weboldal készítés Budapest',
    lead: 'Weboldal, ami',
    accent: 'ügyfelet hoz.',
    intro: 'Gyors, mobilbarát és a Google-ben is megtalálható oldalak kis- és középvállalkozásoknak. Fix ár, két hét alatt élesben.',
    primary: { label: 'Foglalj konzultációt', href: '/#kapcsolat' },
    secondary: { label: 'Csomagok és árak', href: '/#csomagok' },
    call: 'Vagy hívj:',
  },
  en: {
    eyebrow: 'Web design · Budapest',
    lead: 'Websites that',
    accent: 'bring in clients.',
    intro: 'Fast, mobile-friendly websites that Google can find – for small businesses. Fixed price, live in two weeks, in English and Hungarian.',
    primary: { label: 'Book a free call', href: '/en#contact' },
    secondary: { label: 'Packages & prices', href: '/en#packages' },
    call: 'Or call me:',
  },
};

/**
 * Hero – big centred headline on a "space" poster (light or dark with the theme), with a rocket flying
 * along a dotted path in the background. Colours are --h-* variables per theme.
 * The whole background is decorative (aria-hidden).
 *
 * Motion (all off with prefers-reduced-motion):
 *  - rise:    headline, text and buttons fade up one after the other on load
 *  - launch:  the rocket flies in along its path, then `float` keeps it drifting
 *  - flick:   the flame flickers
 *  - puff:    smoke clouds rise behind the rocket and fade
 *  - march:   the dots of the flight path keep moving towards the rocket
 *  - twinkle: stars pulse; the planet's ring slowly tilts (`orbit`)
 */
@Component({
  selector: 'app-hero',
  template: `
    <section id="top" class="hero space-dots relative isolate overflow-hidden text-(--h-text)">
      <!-- Background scene -->
      <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <!-- flight path: from the bottom left corner up to the rocket -->
        <svg class="absolute inset-0 size-full" viewBox="0 0 1000 600" preserveAspectRatio="none">
          <path class="path" d="M-20 620 C 260 560 520 470 700 330 S 900 120 905 95" fill="none" style="stroke: var(--h-path)"
                stroke-width="2.5" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke" />
        </svg>

        <!-- planet with a ring, bottom left -->
        <div class="planet">
          <span class="ring"></span>
        </div>

        <!-- twinkling stars -->
        @for (s of stars; track $index) {
          <span class="star" [style.left]="s[0]" [style.top]="s[1]" [style.background]="s[2]" [style.animation-delay]="s[3]"></span>
        }

        <!-- the rocket with its smoke -->
        <div class="rocket-wrap">
          <span class="puff" style="--dx: -40px; --dy: 40px"></span>
          <span class="puff" style="--dx: -60px; --dy: 20px; animation-delay: -1s"></span>
          <span class="puff" style="--dx: -24px; --dy: 56px; animation-delay: -2s"></span>
          <svg class="rocket" viewBox="0 0 120 210">
            <g transform="rotate(38 60 105)">
              <path class="flame" d="M44 150 Q60 212 76 150 Z" fill="#f4b6cc" />
              <path class="flame inner" d="M51 150 Q60 188 69 150 Z" style="fill: var(--h-flame-inner)" />
              <path d="M38 108 L12 162 L40 150 Z M82 108 L108 162 L80 150 Z" fill="#9d174d" />
              <rect x="43" y="140" width="34" height="12" rx="3" fill="#9fb6bc" />
              <path d="M60 8 C88 40 95 92 85 142 L35 142 C25 92 32 40 60 8 Z" style="fill: var(--h-rocket)" />
              <circle cx="60" cy="72" r="15" stroke="#9d174d" stroke-width="7" style="fill: var(--h-window)" />
              <path d="M38 120 H82" stroke-width="3" style="stroke: var(--h-stripe)" />
            </g>
          </svg>
        </div>
      </div>

      <!-- Content -->
      <div class="mx-auto flex min-h-[inherit] max-w-[1100px] flex-col items-center justify-center gap-7 px-gutter py-20 text-center">
        <!-- The small label is part of the H1: it holds the main search phrase ("Weboldal készítés Budapest").
             The {{ ' ' }} keep the lines apart as words for Google and screen readers. -->
        <h1 class="m-0 flex flex-col gap-7">
          <span class="rise block font-sans text-sm leading-5 font-semibold tracking-[0.22em] text-(--h-eyebrow) uppercase">{{ t().eyebrow }}</span>{{ ' ' }}
          <span class="rise block leading-[0.95] font-bold tracking-tight [animation-delay:0.1s]">
            <span class="block text-[clamp(2.6rem,6.2vw,5.75rem)]">{{ t().lead }}</span>{{ ' ' }}
            <span class="block text-[clamp(3rem,7.6vw,7rem)] text-(--h-accent)">{{ t().accent }}</span>
          </span>
        </h1>
        <p class="rise m-0 max-w-[640px] text-[clamp(1.05rem,1.4vw,1.25rem)] text-(--h-muted) [animation-delay:0.2s]">{{ t().intro }}</p>
        <div class="rise flex flex-wrap justify-center gap-3 [animation-delay:0.3s]">
          <a [href]="t().primary.href" class="cta rounded-full px-7 py-4 font-semibold no-underline">{{ t().primary.label }} →</a>
          <a [href]="t().secondary.href" class="ghost rounded-full px-7 py-4 font-semibold no-underline">
            {{ t().secondary.label }}
          </a>
        </div>
        <p class="rise m-0 text-sm text-(--h-subtle) [animation-delay:0.4s]">
          {{ t().call }} <a [href]="'tel:' + site.phone" class="font-semibold text-(--h-text)">{{ site.phoneDisplay }}</a>
        </p>
      </div>
    </section>
  `,
  styles: `
    /* All colours are theme variables: a light poster by default, the dark space poster in .dark. */
    .hero {
      --h-bg: linear-gradient(160deg, #e4f3f6 0%, #cde8ee 45%, #b3dbe4 100%);
      --h-glow-1: rgb(255 255 255 / 0.45);
      --h-glow-2: rgb(157 23 77 / 0.12);
      --h-text: #0b2a33;
      --h-muted: #3d5a63;
      --h-subtle: #5b7680;
      --h-eyebrow: #005f73;
      --h-accent: #9d174d;
      --h-cta-bg: #005f73;
      --h-cta-text: #ffffff;
      --h-cta-glow: rgb(0 95 115 / 0.4);
      --h-ghost: rgb(11 42 51 / 0.3);
      --h-ghost-hover: rgb(11 42 51 / 0.06);
      --h-path: #005f73;
      --h-planet: #a6d3dc;
      --h-ring: #9d174d;
      --h-puff: #eaf6f8;
      --h-star: #9fb6bc;
      --h-rocket: #005f73;
      --h-window: #ffffff;
      --h-stripe: rgb(255 255 255 / 0.5);
      --h-flame-inner: #ffffff;

      min-height: clamp(560px, calc(100svh - 81px), 820px);
      background:
        radial-gradient(ellipse 60% 50% at 85% 10%, var(--h-glow-1), transparent 70%),
        radial-gradient(ellipse 50% 45% at 10% 95%, var(--h-glow-2), transparent 70%),
        var(--h-bg);
      --dots-size: 620px 460px;
    }
    :host-context(.dark) .hero {
      --h-bg: #0a1822;
      --h-glow-1: rgb(63 208 196 / 0.16);
      --h-glow-2: rgb(157 23 77 / 0.28);
      --h-text: #eaf4f5;
      --h-muted: #c5dadf;
      --h-subtle: #9fb6bc;
      --h-eyebrow: #3fd0c4;
      --h-accent: #f4b6cc;
      --h-cta-bg: #3fd0c4;
      --h-cta-text: #0a1822;
      --h-cta-glow: rgb(63 208 196 / 0.5);
      --h-ghost: rgb(255 255 255 / 0.4);
      --h-ghost-hover: rgb(255 255 255 / 0.1);
      --h-path: #3fd0c4;
      --h-planet: #0e4a5a;
      --h-ring: #f4b6cc;
      --h-puff: #d6e6e9;
      --h-star: #ffffff;
      --h-rocket: #ffffff;
      --h-window: #0a1822;
      --h-stripe: #d6e6e9;
      --h-flame-inner: #ffffff;
    }
    .cta {
      color: var(--h-cta-text);
      background: var(--h-cta-bg);
      transition: translate 0.2s ease, box-shadow 0.2s ease;
    }
    .cta:hover { box-shadow: 0 10px 30px -8px var(--h-cta-glow); }
    .ghost {
      color: var(--h-text);
      border: 1.5px solid var(--h-ghost);
      transition: border-color 0.2s ease, background-color 0.2s ease, translate 0.2s ease;
    }
    .ghost:hover { border-color: var(--h-text); background: var(--h-ghost-hover); }

    .rise { animation: rise 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both; }

    .path { animation: march 1.6s linear infinite; opacity: 0.55; }

    .planet {
      position: absolute;
      left: -70px;
      bottom: -90px;
      width: 260px;
      height: 260px;
      border-radius: 50%;
      background: var(--h-planet);
    }
    .ring {
      position: absolute;
      left: -40px;
      top: 104px;
      width: 340px;
      height: 54px;
      border: 3px solid var(--h-ring);
      border-radius: 50%;
      opacity: 0.8;
      animation: orbit 9s ease-in-out infinite alternate;
    }
    .star {
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      animation: twinkle 2.6s ease-in-out infinite alternate;
    }

    .rocket-wrap {
      position: absolute;
      right: 6%;
      top: 7%;
      width: clamp(120px, 15vw, 230px);
      aspect-ratio: 120 / 210;
      animation:
        launch 1.6s cubic-bezier(0.2, 0.8, 0.2, 1) both,
        float 4s ease-in-out 1.6s infinite;
    }
    .rocket { display: block; width: 100%; height: 100%; overflow: visible; }
    .flame {
      transform-box: fill-box;
      transform-origin: 50% 0;
      animation: flick 0.12s ease-in-out infinite alternate;
    }
    .flame.inner { animation-duration: 0.09s; }
    .puff {
      position: absolute;
      left: 10%;
      bottom: 12%;
      width: 34%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--h-puff);
      opacity: 0;
      animation: puff 3s ease-out infinite;
    }

    /* Below 1100px the centred text reaches the rocket: make it smaller and quieter. */
    @media (max-width: 1100px) {
      .rocket-wrap { opacity: 0.45; right: 3%; top: 4%; }
      .planet { opacity: 0.6; }
    }

    @keyframes rise { from { opacity: 0; transform: translateY(24px); } }
    @keyframes march { to { stroke-dashoffset: -32; } }
    @keyframes launch { from { opacity: 0; transform: translate(-260px, 300px) scale(0.6); } }
    @keyframes float { 50% { transform: translate(8px, -14px); } }
    @keyframes flick {
      from { transform: scaleY(0.65); opacity: 0.7; }
      to { transform: scaleY(1.2); opacity: 1; }
    }
    @keyframes puff {
      0% { opacity: 0.7; transform: scale(0.3); }
      100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1.6); }
    }
    @keyframes twinkle { to { opacity: 0.15; transform: scale(0.5); } }
    @keyframes orbit { to { transform: rotate(-10deg); } }

    @media (prefers-reduced-motion: reduce) {
      .rise, .path, .ring, .star, .rocket-wrap, .flame { animation: none; }
      .puff { display: none; }
    }
  `,
})
export class Hero {
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly t = computed(() => TEXT[this.lang()]);
  protected readonly site = SITE;

  /** [left, top, colour, animation-delay] */
  protected readonly stars: [string, string, string, string][] = [
    ['8%', '14%', 'var(--h-star)', '0s'],
    ['22%', '30%', '#f4b6cc', '-0.6s'],
    ['31%', '9%', '#facc15', '-1.2s'],
    ['48%', '6%', 'var(--h-star)', '-1.8s'],
    ['62%', '18%', '#7fd6df', '-0.3s'],
    ['74%', '62%', 'var(--h-star)', '-0.9s'],
    ['88%', '74%', '#f4b6cc', '-1.5s'],
    ['93%', '48%', '#facc15', '-2.1s'],
    ['14%', '58%', '#7fd6df', '-1s'],
    ['40%', '88%', 'var(--h-star)', '-0.4s'],
    ['58%', '84%', '#facc15', '-1.7s'],
  ];
}
