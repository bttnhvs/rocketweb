import { Component, computed, input } from '@angular/core';
import { BlogPost } from '../../models/content';

/** Cover themes – every post has its own one in blog.json ("cover"). */
export type CoverTheme = BlogPost['cover'];

/** Background colours per theme, so two covers next to each other never look alike. */
const SKY: Record<CoverTheme, { planet: string; band: string; hill: string }> = {
  prices: { planet: '#123f4a', band: '#1b5361', hill: '#0e4a5a' },
  builder: { planet: '#5b1a38', band: '#7a2348', hill: '#123f4a' },
  map: { planet: '#0e5a66', band: '#12707e', hill: '#15323d' },
  content: { planet: '#1d4552', band: '#2a5a69', hill: '#4a1a33' },
  relaunch: { planet: '#0b5d57', band: '#0f766e', hill: '#0e3a4a' },
  domain: { planet: '#2b3f63', band: '#38507c', hill: '#0e4a5a' },
};

/**
 * Illustrated blog cover, drawn as inline SVG in the site's palette (dark space
 * background like the featured package and the contact card). No photos: nothing
 * to license, nothing to download, sharp on every screen.
 * Purely decorative (aria-hidden): the post title next to it says the same.
 *
 * Drawing area: the list crops the top and bottom 40 units (16:7), and the rocket
 * lands next to the artwork, left or right – keep the artwork inside x 90–505, y 55–310.
 */
@Component({
  selector: 'app-blog-cover',
  template: `
    <svg viewBox="0 0 640 360" class="block h-auto w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="640" height="360" fill="#0a1822" />
      <!-- faint orbits -->
      <g fill="none" stroke="#7fd6df" stroke-opacity=".13" stroke-width="1.5">
        <ellipse cx="320" cy="190" rx="300" ry="120" transform="rotate(-14 320 190)" stroke-dasharray="3 9" />
        <ellipse cx="320" cy="190" rx="360" ry="170" transform="rotate(-14 320 190)" />
      </g>
      @for (s of stars; track $index) {
        <circle [attr.cx]="s[0]" [attr.cy]="s[1]" [attr.r]="s[2]" [attr.fill]="s[3]" />
      }
      <!-- planet with bands and a ring, and a cratered moon -->
      <circle cx="560" cy="40" r="66" [attr.fill]="sky().planet" />
      <path d="M496 56 Q560 82 625 52 L620 68 Q560 96 503 73 Z" [attr.fill]="sky().band" />
      <path d="M497 22 Q560 44 623 20 L625 30 Q560 54 495 32 Z" [attr.fill]="sky().band" opacity=".6" />
      <path d="M470 62 C 500 84, 620 52, 648 14" fill="none" stroke="#a9c7ce" stroke-opacity=".45" stroke-width="4" stroke-linecap="round" />
      <circle cx="80" cy="335" r="92" [attr.fill]="sky().hill" />
      <g fill="#0a1822" opacity=".28">
        <circle cx="60" cy="278" r="13" /><circle cx="112" cy="300" r="8" /><circle cx="34" cy="312" r="7" /><circle cx="86" cy="326" r="15" />
      </g>

      <!-- The logo's rocket; it flies behind the artwork, on every cover along another path: .cover-rocket in styles.css.
           Drawn around 0,0 with its nose to the right, because that is the direction offset-path turns along the path. -->
      <g class="cover-rocket" [attr.data-flight]="theme()">
        <g transform="rotate(90) scale(1.1) translate(-32 -32)">
          <path d="M27 43 Q32 58 37 43 Z" fill="#f4b6cc" />
          <path d="M24 35 L16 46 L25 43 Z M40 35 L48 46 L39 43 Z" fill="#fff" opacity=".75" />
          <path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" fill="#fff" />
          <circle cx="32" cy="25" r="5" fill="#0e7490" />
        </g>
      </g>

      @switch (theme()) {
        @case ('prices') {
          <!-- itemised offer, a price tag in front of it, coins -->
          <g transform="rotate(4 390 180)">
            <path d="M306 62 H474 V296 l-14 -10 -14 10 -14 -10 -14 10 -14 -10 -14 10 -14 -10 -14 10 -14 -10 -14 10 -14 -10 -14 10 Z" fill="#ffffff" />
            <rect x="324" y="80" width="78" height="12" rx="6" fill="#0b2a33" />
            <rect x="324" y="99" width="50" height="7" rx="3.5" fill="#b4c8cd" />
            <circle cx="446" cy="93" r="13" fill="#e3f1f3" /><path d="M440 93l4 5 8-9" fill="none" stroke="#0e7490" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            @for (y of [126, 150, 174, 198]; track y) {
              <circle cx="331" [attr.cy]="y" r="7" fill="#3fd0c4" />
              <path [attr.d]="'M327.5 ' + y + 'l2.5 3 4.5-5'" fill="none" stroke="#0b2a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              <rect x="346" [attr.y]="y - 4" [attr.width]="y % 4 ? 62 : 48" height="8" rx="4" fill="#9fb6bc" />
              <rect x="430" [attr.y]="y - 4" width="28" height="8" rx="4" fill="#d6e6e9" />
            }
            <path d="M324 218 H458" stroke="#c5dadf" stroke-width="2" stroke-dasharray="4 5" />
            <rect x="324" y="232" width="134" height="32" rx="8" fill="#0e7490" />
            <rect x="336" y="244" width="40" height="8" rx="4" fill="#ffffff" opacity=".8" /><rect x="412" y="243" width="34" height="10" rx="5" fill="#f4b6cc" />
          </g>
          <path d="M160 148 C 116 140, 104 96, 140 72 S 196 78, 176 112" fill="none" stroke="#f472b6" stroke-width="3.5" stroke-linecap="round" />
          <g transform="translate(138 112) rotate(-9)">
            <path d="M0 40 L40 0 H196 A14 14 0 0 1 210 14 V126 A14 14 0 0 1 196 140 H40 L0 100 Z" fill="#0b8a80" />
            <path d="M0 36 L38 0 H192 A14 14 0 0 1 206 14 V122 A14 14 0 0 1 192 136 H38 L0 98 Z" fill="#3fd0c4" />
            <path d="M12 42 L43 12 H188 A6 6 0 0 1 194 18 V118 A6 6 0 0 1 188 124 H43 L12 92 Z" fill="none" stroke="#0b2a33" stroke-opacity=".4" stroke-width="2" stroke-dasharray="6 5" />
            <circle cx="32" cy="67" r="11" fill="#0a1822" /><circle cx="32" cy="67" r="14" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="3" />
            <text x="118" y="88" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-size="62" font-weight="700" fill="#0b2a33">Ft</text>
          </g>
          @for (c of coins; track $index) {
            <g [attr.transform]="'translate(' + c[0] + ' ' + c[1] + ')'">
              <path d="M-30 0 V9 A30 10 0 0 0 30 9 V0 Z" fill="#9d174d" />
              <path d="M-18 9v8M-6 11v8M6 11v8M18 9v8" stroke="#f4b6cc" stroke-opacity=".45" stroke-width="2" />
              <ellipse rx="30" ry="10" fill="#f4b6cc" /><ellipse rx="20" ry="6" fill="none" stroke="#9d174d" stroke-opacity=".6" stroke-width="2" />
            </g>
          }
        }
        @case ('builder') {
          <!-- left: drag-and-drop builder; right: code editor -->
          <g>
            <rect x="112" y="66" width="228" height="188" rx="12" fill="#ffffff" />
            <path d="M112 90 V78 A12 12 0 0 1 124 66 H328 A12 12 0 0 1 340 78 V90 Z" fill="#d6e6e9" />
            <circle cx="127" cy="78" r="4" fill="#f472b6" /><circle cx="140" cy="78" r="4" fill="#9fb6bc" /><circle cx="153" cy="78" r="4" fill="#3fd0c4" />
            <rect x="112" y="90" width="46" height="152" fill="#e3f1f3" />
            @for (y of [100, 130, 160, 190]; track y) {
              <rect x="123" [attr.y]="y" width="24" height="20" rx="5" fill="#ffffff" stroke="#9fb6bc" stroke-width="1.5" />
            }
            <path d="M128 114l5-6 4 4 3-3 3 5M128 136h14M128 141h9M128 170l7-6 7 6M129 196h12v8h-12z" fill="none" stroke="#0e7490" stroke-width="2" stroke-linejoin="round" />
            <rect x="172" y="102" width="110" height="46" rx="6" fill="#0e7490" /><rect x="182" y="114" width="52" height="8" rx="4" fill="#ffffff" /><rect x="182" y="128" width="32" height="8" rx="4" fill="#f4b6cc" />
            <rect x="172" y="160" width="50" height="58" rx="6" fill="none" stroke="#0e7490" stroke-width="2" stroke-dasharray="5 4" />
            <g transform="rotate(-7 200 190)">
              <rect x="184" y="172" width="54" height="58" rx="6" fill="#f4b6cc" /><path d="M190 214l13-16 10 10 7-7 12 13z" fill="#9d174d" opacity=".75" /><circle cx="224" cy="187" r="5" fill="#ffffff" />
            </g>
            <path d="M226 214 l0 26 6-6 5 11 6-3-5-10 9-1z" fill="#0b2a33" stroke="#ffffff" stroke-width="2" stroke-linejoin="round" />
          </g>
          <g>
            <rect x="284" y="118" width="220" height="184" rx="12" fill="#0d2b36" stroke="#2f6472" stroke-width="2" />
            <path d="M285 142 V130 A11 11 0 0 1 296 119 H492 A11 11 0 0 1 503 130 V142 Z" fill="#143c49" />
            <rect x="296" y="124" width="64" height="18" rx="4" fill="#0d2b36" /><circle cx="306" cy="133" r="3.5" fill="#f472b6" /><rect x="314" y="130" width="36" height="6" rx="3" fill="#a9c7ce" />
            @for (l of code; track $index) {
              <rect x="296" [attr.y]="152 + $index * 16" width="8" height="5" rx="2.5" fill="#3d6472" />
              <rect [attr.x]="316 + l[0]" [attr.y]="151 + $index * 16" [attr.width]="l[1]" height="7" rx="3.5" [attr.fill]="l[2]" />
              <rect [attr.x]="322 + l[0] + l[1]" [attr.y]="151 + $index * 16" [attr.width]="l[3]" height="7" rx="3.5" [attr.fill]="l[4]" />
            }
            <rect x="398" y="276" width="2.5" height="13" fill="#ffffff" />
            <circle cx="482" cy="284" r="26" fill="#3fd0c4" /><path d="M475 275l-9 9 9 9M489 275l9 9-9 9M485 272l-6 24" fill="none" stroke="#0b2a33" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          </g>
        }
        @case ('map') {
          <!-- map with streets, park and river, one highlighted place and its card -->
          <rect x="126" y="60" width="376" height="246" rx="16" fill="#e3f1f3" />
          <path d="M126 236 C 190 214, 214 262, 280 246 S 392 200, 502 226 V262 C 400 236, 350 270, 290 280 S 190 252, 126 272 Z" fill="#7fd6df" />
          <path d="M392 60 H486 A16 16 0 0 1 502 76 V132 L418 140 Z" fill="#a6dcc9" />
          <g fill="#3f9f86"><circle cx="438" cy="88" r="9" /><circle cx="460" cy="108" r="11" /><circle cx="482" cy="84" r="8" /><circle cx="432" cy="118" r="7" /></g>
          <g fill="none" stroke="#ffffff" stroke-linecap="butt">
            <path d="M126 164 L502 148" stroke-width="15" /><path d="M250 60 L286 306" stroke-width="13" /><path d="M396 60 L436 306" stroke-width="11" />
            <path d="M126 112 L258 106 M330 60 L346 154 M176 60 L190 160 M276 200 L420 194" stroke-width="7" />
          </g>
          <path d="M126 164 L502 148" stroke="#c5dadf" stroke-width="1.5" stroke-dasharray="9 8" fill="none" />
          <g fill="#c5dadf">
            <rect x="138" y="72" width="28" height="28" rx="4" /><rect x="198" y="72" width="38" height="24" rx="4" /><rect x="272" y="74" width="46" height="26" rx="4" /><rect x="350" y="76" width="34" height="24" rx="4" />
            <rect x="142" y="124" width="34" height="24" rx="4" /><rect x="204" y="120" width="40" height="26" rx="4" /><rect x="284" y="166" width="40" height="22" rx="4" /><rect x="450" y="170" width="38" height="34" rx="4" /><rect x="142" y="180" width="48" height="26" rx="4" /><rect x="206" y="178" width="42" height="24" rx="4" />
          </g>
          <!-- competitors: small grey pins -->
          @for (p of [[186, 134], [468, 192]]; track $index) {
            <path [attr.transform]="'translate(' + p[0] + ' ' + p[1] + ')'" d="M0 0 C-11 -13 -12 -18 -12 -23 A12 12 0 0 1 12 -23 C12 -18 11 -13 0 0 Z M0 -28 a5 5 0 1 0 .01 0 Z" fill="#557078" fill-rule="evenodd" />
          }
          <ellipse cx="350" cy="178" rx="30" ry="9" fill="#0b2a33" opacity=".22" /><ellipse cx="350" cy="178" rx="46" ry="15" fill="none" stroke="#9d174d" stroke-opacity=".5" stroke-width="2" />
          <path d="M350 178 C318 142 312 124 312 108 A38 38 0 0 1 388 108 C388 124 382 142 350 178 Z" fill="#9d174d" />
          <circle cx="350" cy="108" r="24" fill="#ffffff" />
          <!-- little shop inside the pin -->
          <path d="M337 107 V121 H363 V107" fill="#e3f1f3" stroke="#0b2a33" stroke-width="2" /><path d="M334 107 L338 96 H362 L366 107 Z" fill="#0e7490" /><path d="M342 96l-1 11M350 96v11M358 96l1 11" stroke="#ffffff" stroke-width="2" /><rect x="346" y="111" width="8" height="10" fill="#0b2a33" />
          <!-- result card -->
          <rect x="108" y="212" width="194" height="82" rx="12" fill="#0b2a33" opacity=".25" /><rect x="104" y="206" width="194" height="82" rx="12" fill="#ffffff" />
          <rect x="116" y="218" width="50" height="58" rx="8" fill="#0e7490" /><path d="M124 262l12-15 9 9 5-5 8 11z" fill="#ffffff" opacity=".85" /><circle cx="152" cy="234" r="5" fill="#f4b6cc" />
          <rect x="178" y="220" width="88" height="10" rx="5" fill="#0b2a33" />
          @for (x of [184, 200, 216, 232, 248]; track x) {
            <path [attr.transform]="'translate(' + x + ' 245)'" d="M0 -7 L2 -2.2 7 -2.2 3 1 4.5 6 0 3 -4.5 6 -3 1 -7 -2.2 -2 -2.2 Z" fill="#9d174d" />
          }
          <rect x="178" y="260" width="58" height="8" rx="4" fill="#9fb6bc" /><circle cx="276" cy="264" r="11" fill="#3fd0c4" /><path d="M271 264h9M277 260l4 4-4 4" fill="none" stroke="#0b2a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        }
        @case ('content') {
          <!-- a phone with a complete page, the must-have parts called out around it -->
          <g fill="none" stroke="#7fd6df" stroke-opacity=".6" stroke-width="2" stroke-dasharray="4 5">
            <path d="M196 106 H252 M196 184 H252 M196 262 H252 M388 206 H440 M388 274 H440" />
          </g>
          <rect x="246" y="44" width="148" height="276" rx="24" fill="#12333c" stroke="#3fd0c4" stroke-width="3" />
          <rect x="256" y="56" width="128" height="252" rx="14" fill="#ffffff" />
          <rect x="300" y="60" width="40" height="7" rx="3.5" fill="#12333c" />
          <rect x="266" y="76" width="34" height="8" rx="4" fill="#0e7490" /><path d="M362 77h12M362 81h12M362 85h12" stroke="#0b2a33" stroke-width="2" />
          <rect x="264" y="94" width="112" height="70" rx="8" fill="#0e4a5a" /><path d="M264 156 L296 124 L318 146 L334 132 L376 164 H272 A8 8 0 0 1 264 156Z" fill="#3fd0c4" opacity=".75" /><circle cx="356" cy="112" r="8" fill="#f4b6cc" />
          <rect x="272" y="102" width="50" height="7" rx="3.5" fill="#ffffff" /><rect x="272" y="114" width="32" height="6" rx="3" fill="#ffffff" opacity=".7" />
          @for (x of [264, 304, 344]; track x) {
            <rect [attr.x]="x" y="172" width="32" height="40" rx="5" fill="#e3f1f3" /><circle [attr.cx]="x + 16" cy="185" r="6" fill="#0e7490" /><rect [attr.x]="x + 6" y="197" width="20" height="4" rx="2" fill="#9fb6bc" /><rect [attr.x]="x + 9" y="204" width="14" height="3" rx="1.5" fill="#c5dadf" />
          }
          <rect x="264" y="222" width="112" height="34" rx="6" fill="#f9e6ee" /><circle cx="280" cy="239" r="9" fill="#9d174d" /><path d="M275 246a5 5 0 0 1 10 0z" fill="#f4b6cc" /><circle cx="280" cy="236" r="3" fill="#f4b6cc" /><rect x="296" y="230" width="68" height="5" rx="2.5" fill="#557078" /><rect x="296" y="241" width="46" height="5" rx="2.5" fill="#9fb6bc" />
          <rect x="264" y="266" width="112" height="26" rx="13" fill="#9d174d" /><rect x="296" y="276" width="48" height="6" rx="3" fill="#ffffff" />
          <!-- callouts: services, opening hours, map | reviews, phone -->
          @for (c of callouts; track $index) {
            <rect [attr.x]="c[0]" [attr.y]="c[1]" width="60" height="54" rx="12" [attr.fill]="$index % 2 ? '#0e7490' : '#ffffff'" />
          }
          <path d="M153 98l5 5 9-10M153 113l5 5 9-10" transform="translate(6 0)" fill="none" stroke="#0e7490" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="166" cy="184" r="15" fill="none" stroke="#ffffff" stroke-width="4" /><path d="M166 175v9l6 5" fill="none" stroke="#f4b6cc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M166 281 C152 265 150 259 150 254 A16 16 0 0 1 182 254 C182 259 180 265 166 281 Z" fill="#9d174d" /><circle cx="166" cy="254" r="6" fill="#ffffff" />
          <path d="M470 188 l5.5 11.5 12.5 1.5 -9 8.5 2.5 12.5 -11.5 -6 -11.5 6 2.5 -12.5 -9 -8.5 12.5 -1.5 Z" fill="#f4b6cc" />
          <path d="M459 262 c-3 13 10 27 24 25 l2-7 -8-5 -4 3 c-4-2-7-6-8-10 l4-3 -4-8 Z" fill="#0e7490" />
        }
        @case ('relaunch') {
          <!-- the tired old page behind, the new one in front, the ranking line keeps rising -->
          <g transform="rotate(-7 190 170)">
            <rect x="106" y="86" width="190" height="156" rx="8" fill="#8fa3a9" /><rect x="106" y="86" width="190" height="20" rx="8" fill="#6d838a" />
            <rect x="114" y="91" width="100" height="10" rx="2" fill="#a9bcc1" /><path d="M276 92l8 8m0-8l-8 8" stroke="#dbe6e8" stroke-width="2" />
            <rect x="118" y="116" width="164" height="14" fill="#74898f" /><rect x="118" y="138" width="42" height="92" fill="#7d9298" /><path d="M124 150h28M124 162h24M124 174h28M124 186h20" stroke="#b9c9cd" stroke-width="3" />
            <rect x="170" y="138" width="60" height="46" fill="#b9c9cd" stroke="#6d838a" stroke-width="2" /><path d="M170 138l60 46M230 138l-60 46" stroke="#6d838a" stroke-width="2" />
            <path d="M172 194h90M172 204h70M172 214h84" stroke="#64797f" stroke-width="4" />
            <path d="M106 242 l0 -34 M106 208 q18 14 34 34 M106 222 q10 8 18 20 M106 242 l24 -24" fill="none" stroke="#e6f1f3" stroke-opacity=".6" stroke-width="1.5" />
          </g>
          <path d="M214 74 C 250 46, 290 48, 312 70" fill="none" stroke="#f4b6cc" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 9" /><path d="M301 70l13 3 1-14" fill="none" stroke="#f4b6cc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <rect x="256" y="92" width="244" height="196" rx="14" fill="#ffffff" /><path d="M256 116 V106 A14 14 0 0 1 270 92 H486 A14 14 0 0 1 500 106 V116 Z" fill="#d6e6e9" />
          <circle cx="272" cy="104" r="4" fill="#f472b6" /><circle cx="285" cy="104" r="4" fill="#9fb6bc" /><circle cx="298" cy="104" r="4" fill="#3fd0c4" /><rect x="314" y="99" width="130" height="10" rx="5" fill="#ffffff" />
          <rect x="270" y="128" width="96" height="12" rx="6" fill="#0b2a33" /><rect x="270" y="146" width="70" height="7" rx="3.5" fill="#9fb6bc" /><rect x="270" y="162" width="54" height="18" rx="9" fill="#0e7490" />
          <rect x="386" y="126" width="100" height="56" rx="8" fill="#0e4a5a" /><path d="M386 176l28-28 18 18 14-12 40 28h-94z" fill="#3fd0c4" opacity=".8" /><circle cx="466" cy="142" r="7" fill="#f4b6cc" />
          <rect x="270" y="194" width="216" height="82" rx="8" fill="#e3f1f3" /><path d="M280 214h196M280 234h196M280 254h196" stroke="#c5dadf" stroke-width="1.5" />
          <path d="M280 258 L312 250 L340 254 L372 236 L404 238 L436 218 L470 204 V268 H280 Z" fill="#3fd0c4" opacity=".35" /><path d="M280 258 L312 250 L340 254 L372 236 L404 238 L436 218 L470 204" fill="none" stroke="#0e7490" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <g fill="#ffffff" stroke="#0e7490" stroke-width="3"><circle cx="312" cy="250" r="4" /><circle cx="372" cy="236" r="4" /><circle cx="436" cy="218" r="4" /></g>
          <!-- first place -->
          <path d="M452 268l-8 40 26-12 26 12-8-40z" fill="#9d174d" /><circle cx="470" cy="250" r="27" fill="#f4b6cc" /><circle cx="470" cy="250" r="20" fill="#ffffff" /><text x="470" y="260" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-size="28" font-weight="700" fill="#9d174d">1</text>
        }
        @case ('domain') {
          <!-- address bar with padlock, wired to the server and to the globe -->
          <path d="M210 118 V150 M414 118 V146 M288 236 H350" fill="none" stroke="#7fd6df" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round" />
          <rect x="116" y="66" width="384" height="52" rx="26" fill="#ffffff" />
          <circle cx="144" cy="92" r="16" fill="#e3f1f3" /><rect x="136" y="90" width="16" height="12" rx="3" fill="#0e7490" /><path d="M139 90v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#0e7490" stroke-width="3" />
          <text x="172" y="100" font-family="Inter, sans-serif" font-size="23" font-weight="600" fill="#0b2a33"><tspan fill="#0b8a80">https://</tspan>www.</text>
          <rect x="324" y="86" width="84" height="12" rx="6" fill="#f4b6cc" /><text x="412" y="100" font-family="Inter, sans-serif" font-size="23" font-weight="600" fill="#0b2a33">.hu</text>
          <circle cx="474" cy="92" r="16" fill="#0e7490" /><path d="M467 92h13M475 86l6 6-6 6" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <!-- server rack -->
          <rect x="136" y="146" width="152" height="160" rx="12" fill="#1b4a58" />
          @for (y of [156, 204, 252]; track y) {
            <rect x="146" [attr.y]="y" width="132" height="42" rx="7" fill="#d6e6e9" /><rect x="146" [attr.y]="y + 34" width="132" height="8" rx="4" fill="#a9c3c9" />
            <circle cx="161" [attr.cy]="y + 17" r="5" fill="#0b8a80" /><circle cx="176" [attr.cy]="y + 17" r="5" [attr.fill]="y === 204 ? '#9d174d' : '#0b8a80'" />
            <path [attr.d]="'M198 ' + (y + 10) + 'v14M208 ' + (y + 10) + 'v14M218 ' + (y + 10) + 'v14M228 ' + (y + 10) + 'v14'" stroke="#557078" stroke-width="4" stroke-linecap="round" /><rect x="242" [attr.y]="y + 12" width="26" height="10" rx="3" fill="#0b2a33" />
          }
          <!-- globe -->
          <circle cx="414" cy="222" r="74" fill="#0e7490" />
          <path d="M366 182 q18-24 42-26 l8 14 -14 10 4 14 -20 8 -6 16 -20-8 q-2-16 6-28zM430 208 l24-10 26 6 q8 22 -2 44 l-20 24 -14-4 -2-24 -16-14zM372 244 l20 4 8 22 -8 10 q-18-14 -20-36z" fill="#3fd0c4" />
          <g fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="2"><ellipse cx="414" cy="222" rx="34" ry="74" /><path d="M414 148v148M340 222h148M352 184h124M352 260h124" /></g>
          <!-- shield with padlock -->
          <path d="M468 232 l34 11 v24 c0 22-14 36-34 44 -20-8-34-22-34-44 v-24 Z" fill="#9d174d" stroke="#ffffff" stroke-width="4" stroke-linejoin="round" />
          <rect x="454" y="265" width="28" height="21" rx="5" fill="#ffffff" /><path d="M460 265v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#ffffff" stroke-width="4" /><circle cx="468" cy="275" r="3.5" fill="#9d174d" />
        }
      }
    </svg>
  `,
})
export class BlogCover {
  readonly theme = input<CoverTheme>('prices');
  protected readonly sky = computed(() => SKY[this.theme()]);

  /** x, y, radius, colour */
  protected readonly stars: [number, number, number, string][] = [
    [40, 60, 2, '#ffffff'], [84, 128, 1.5, '#7fd6df'], [300, 30, 2, '#f4b6cc'], [610, 200, 1.5, '#ffffff'],
    [596, 172, 2.5, '#39ff14'], [540, 312, 2, '#f4b6cc'], [230, 328, 1.5, '#ffffff'], [420, 34, 1.5, '#7fd6df'],
    [60, 210, 1.5, '#ffffff'], [612, 262, 1.5, '#7fd6df'], [96, 56, 1.5, '#f4b6cc'], [28, 160, 1.2, '#ffffff'],
    [530, 230, 1.5, '#ffffff'], [566, 270, 1.2, '#7fd6df'], [200, 48, 1.2, '#ffffff'], [360, 336, 1.5, '#7fd6df'],
  ];
  /** 'prices': coin stacks, bottom coin first. */
  protected readonly coins: [number, number][] = [[424, 294], [424, 280], [424, 266], [486, 296], [486, 282]];
  /** 'builder': code lines – indent, first token width + colour, second token width + colour. */
  protected readonly code: [number, number, string, number, string][] = [
    [0, 34, '#f472b6', 62, '#7fd6df'], [12, 48, '#a9c7ce', 40, '#3fd0c4'], [12, 26, '#f472b6', 78, '#a9c7ce'],
    [24, 58, '#3fd0c4', 34, '#f4b6cc'], [24, 40, '#7fd6df', 60, '#a9c7ce'], [12, 20, '#f472b6', 30, '#7fd6df'],
    [12, 66, '#a9c7ce', 24, '#3fd0c4'], [0, 28, '#f472b6', 22, '#a9c7ce'],
  ];
  /** 'content': top-left corners of the callout tiles. */
  protected readonly callouts: [number, number][] = [[136, 79], [136, 157], [136, 235], [440, 179], [440, 247]];
}
