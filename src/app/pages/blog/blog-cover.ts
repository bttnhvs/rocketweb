import { Component, input } from '@angular/core';

/** Cover themes – a post picks one in blog.json ("cover"). */
export type CoverTheme = 'prices' | 'seo' | 'design' | 'mobile';

/**
 * Illustrated blog cover, drawn as inline SVG in the site's palette (dark space
 * background like the featured package and the contact card). No photos: nothing
 * to license, nothing to download, sharp on every screen and only a few hundred bytes.
 * Purely decorative (aria-hidden): the post title next to it says the same.
 */
@Component({
  selector: 'app-blog-cover',
  template: `
    <svg viewBox="0 0 640 360" class="block h-auto w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="640" height="360" fill="#0a1822" />
      <!-- stars -->
      @for (s of stars; track $index) {
        <circle [attr.cx]="s[0]" [attr.cy]="s[1]" [attr.r]="s[2]" [attr.fill]="s[3]" />
      }
      <!-- planet + ring, shared by every theme -->
      <circle cx="560" cy="40" r="70" fill="#123f4a" />
      <circle cx="96" cy="330" r="90" fill="#0e4a5a" />
      <!-- The logo's rocket; it flies behind the artwork. When it moves: .cover-rocket in styles.css. -->
      <g class="cover-rocket">
        <g transform="translate(545 135) rotate(45) scale(1.1) translate(-32 -32)">
          <path d="M27 43 Q32 58 37 43 Z" fill="#f4b6cc" />
          <path d="M24 35 L16 46 L25 43 Z M40 35 L48 46 L39 43 Z" fill="#fff" opacity=".75" />
          <path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" fill="#fff" />
          <circle cx="32" cy="25" r="5" fill="#0e7490" />
        </g>
      </g>

      @switch (theme()) {
        @case ('prices') {
          <!-- price tag with a hole and "Ft", plus coins -->
          <g transform="translate(200 70) rotate(-8)">
            <path d="M0 40 L40 0 H220 A16 16 0 0 1 236 16 V184 A16 16 0 0 1 220 200 H40 L0 160 Z" fill="#facc15" />
            <circle cx="36" cy="100" r="12" fill="#0a1822" />
            <text x="138" y="122" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-size="64" font-weight="700" fill="#0a1822">Ft</text>
          </g>
          <path d="M146 112 C 110 90, 90 60, 120 30" fill="none" stroke="#f472b6" stroke-width="4" stroke-linecap="round" />
          @for (c of coins; track $index) {
            <g [attr.transform]="'translate(' + c[0] + ' ' + c[1] + ')'">
              <ellipse cx="0" cy="8" rx="34" ry="12" fill="#0b8a80" />
              <ellipse cx="0" cy="0" rx="34" ry="12" fill="#3fd0c4" />
            </g>
          }
        }
        @case ('seo') {
          <!-- search bar + magnifier + rising bars -->
          <rect x="150" y="90" width="340" height="56" rx="28" fill="#ffffff" />
          <circle cx="186" cy="118" r="12" fill="none" stroke="#0e7490" stroke-width="4" />
          <path d="M195 127l10 10" stroke="#0e7490" stroke-width="4" stroke-linecap="round" />
          <rect x="222" y="110" width="180" height="14" rx="7" fill="#d6e6e9" />
          @for (b of bars; track $index) {
            <rect [attr.x]="b[0]" [attr.y]="b[1]" width="44" [attr.height]="300 - b[1]" rx="8" [attr.fill]="b[2]" />
          }
        }
        @case ('design') {
          <!-- browser window with layout blocks -->
          <rect x="170" y="70" width="300" height="220" rx="14" fill="#ffffff" />
          <rect x="170" y="70" width="300" height="30" rx="14" fill="#e3f1f3" />
          <circle cx="190" cy="85" r="5" fill="#f472b6" /><circle cx="206" cy="85" r="5" fill="#facc15" /><circle cx="222" cy="85" r="5" fill="#3fd0c4" />
          <rect x="190" y="116" width="150" height="18" rx="9" fill="#0b2a33" />
          <rect x="190" y="144" width="110" height="10" rx="5" fill="#9fb6bc" />
          <rect x="190" y="174" width="80" height="28" rx="14" fill="#0e7490" />
          <rect x="360" y="116" width="90" height="150" rx="10" fill="#f4b6cc" />
        }
        @case ('mobile') {
          <!-- phone with a lightning bolt (fast) -->
          <rect x="250" y="50" width="140" height="270" rx="24" fill="#0b2a33" stroke="#3fd0c4" stroke-width="4" />
          <rect x="264" y="76" width="112" height="216" rx="10" fill="#ffffff" />
          <path d="M330 110 L296 190 H322 L310 260 L352 170 H326 Z" fill="#facc15" />
        }
      }
    </svg>
  `,
})
export class BlogCover {
  readonly theme = input<CoverTheme>('prices');

  protected readonly stars: [number, number, number, string][] = [
    [40, 40, 2, '#ffffff'], [120, 150, 1.5, '#7fd6df'], [300, 30, 2, '#f4b6cc'], [430, 210, 1.5, '#ffffff'],
    [600, 170, 2.5, '#39ff14'], [520, 300, 2, '#facc15'], [250, 320, 1.5, '#ffffff'], [380, 60, 1.5, '#f87171'],
    [80, 230, 1.5, '#ffffff'], [610, 260, 1.5, '#7fd6df'],
  ];
  protected readonly coins: [number, number][] = [[470, 270], [470, 252], [470, 234], [540, 286], [540, 268]];
  protected readonly bars: [number, number, string][] = [[200, 250, '#0e4a5a'], [260, 220, '#0e7490'], [320, 190, '#3fd0c4'], [380, 165, '#f472b6']];
}
