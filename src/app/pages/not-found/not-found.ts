import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { isEnPath } from '../../core/page-lang';
import { SeoService } from '../../core/seo.service';

const TEXT = {
  hu: {
    title: 'Ez a rakéta eltévedt',
    intro: 'Ilyen oldal nincs: lehet, hogy elköltözött, vagy elírás van a linkben.',
    home: { label: 'Vissza a főoldalra', href: '/' },
    contact: { label: 'Írj nekem', href: '/kapcsolat' },
    seoTitle: 'Az oldal nem található – RocketWeb',
  },
  en: {
    title: 'This rocket got lost',
    intro: 'There is no such page: it may have moved, or there is a typo in the link.',
    home: { label: 'Back to the home page', href: '/en' },
    contact: { label: 'Write to me', href: '/en/contact' },
    seoTitle: 'Page not found – RocketWeb',
  },
};

/**
 * "Not found" page. It is prerendered once, as /404; CloudFront answers every unknown address with
 * that file and the status 404 (infra/lib/site-stack.ts). In the browser the router sees the wrong
 * address, matches "**" and opens this same component, so the language can follow the address:
 * under /en/… the text turns English.
 *
 * The rocket keeps circling the planet (offset-path); with reduced motion it stands still.
 */
@Component({
  selector: 'app-not-found',
  template: `
    <section class="mx-auto flex max-w-page flex-col items-center gap-6 px-gutter py-section text-center">
      <svg aria-hidden="true" viewBox="0 0 420 240" class="w-full max-w-[420px] overflow-visible">
        <ellipse cx="210" cy="120" rx="180" ry="85" class="orbit" />
        <circle cx="210" cy="120" r="62" class="planet" />
        <text x="210" y="138" text-anchor="middle" class="code">404</text>
        <g fill="#f472b6"><circle cx="40" cy="40" r="3" /><circle cx="330" cy="222" r="3" /></g>
        <g fill="#38bdf8"><circle cx="372" cy="36" r="4" /><circle cx="84" cy="214" r="3" /></g>
        <!-- The logo's rocket, drawn around 0,0 with its nose to the right: offset-path turns that way. -->
        <g class="lost">
          <g transform="rotate(90) scale(1.1) translate(-32 -28)">
            <path d="M27 43 Q32 60 37 43 Z" fill="#f472b6" />
            <path d="M24 35 L15 47 L25 43 Z M40 35 L49 47 L39 43 Z" class="fin" />
            <path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" class="body" />
            <circle cx="32" cy="25" r="5" class="window" />
          </g>
        </g>
      </svg>
      <h1 class="m-0 text-[clamp(2.25rem,3.5vw,3.25rem)] font-bold">{{ t.title }}<span class="text-berry" aria-hidden="true">.</span></h1>
      <p class="m-0 max-w-[520px] text-[19px] text-muted">{{ t.intro }}</p>
      <div class="flex flex-wrap justify-center gap-3">
        <a [href]="t.home.href" class="rounded-full btn-primary px-6 py-3.5 font-semibold no-underline">{{ t.home.label }}</a>
        <a [href]="t.contact.href" class="rounded-full btn-outline px-6 py-3.5 font-semibold no-underline">{{ t.contact.label }}</a>
      </div>
    </section>
  `,
  styles: `
    .orbit { fill: none; stroke: var(--line-strong); stroke-width: 2; stroke-dasharray: 1 10; stroke-linecap: round; }
    .planet { fill: var(--soft); stroke: var(--line-strong); stroke-width: 1.5; }
    .code { fill: var(--primary); font: 700 50px var(--font-display); letter-spacing: -0.02em; }
    .body { fill: var(--primary); }
    .fin { fill: var(--berry); }
    .window { fill: var(--surface); }
    .lost {
      offset-path: path('M390 120 A180 85 0 0 1 30 120 A180 85 0 0 1 390 120');
      offset-distance: 88%;
      animation: circle 9s linear infinite;
    }
    @keyframes circle { from { offset-distance: 0%; } to { offset-distance: 100%; } }
    @media (prefers-reduced-motion: reduce) { .lost { animation: none; } }
  `,
})
export class NotFound {
  private readonly lang = isEnPath(inject(Router).url) ? 'en' : 'hu';
  protected readonly t = TEXT[this.lang];

  constructor() {
    const t = this.t;
    inject(SeoService).set({ title: t.seoTitle, description: t.intro, path: '/404', lang: this.lang, noindex: true });
  }
}
