import { Component } from '@angular/core';
import { RevealDirective } from './reveal.directive';

/**
 * Decoration above the four career cards on the about pages: the logo's rocket flies
 * from the first card to the last ONE time, when the strip scrolls into view, and
 * leaves a thin line behind. Only from lg, where the cards stand in a single row.
 *
 * How: the line + rocket are one full-width block that slides in from -100%
 * (transform only) and the strip clips it. Without JS, or with reduced motion,
 * it simply sits at its final place.
 */
@Component({
  selector: 'app-path-flight',
  imports: [RevealDirective],
  host: { class: 'hidden lg:block', 'aria-hidden': 'true' },
  template: `
    <div appReveal class="track overflow-hidden">
      <div class="flight flex items-center">
        <span class="h-0.5 grow rounded-full bg-[#3fd0c4]/50"></span>
        <svg width="36" height="36" viewBox="0 0 64 64" class="shrink-0">
          <g transform="rotate(90 32 32)">
            <path d="M27 43 Q32 58 37 43 Z" fill="#f4b6cc" />
            <path d="M24 35 L16 46 L25 43 Z M40 35 L48 46 L39 43 Z" fill="#fff" opacity=".75" />
            <path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" fill="#fff" />
            <circle cx="32" cy="25" r="5" fill="#0e7490" />
          </g>
        </svg>
      </div>
    </div>
  `,
  styles: `
    .flight {
      transition: transform 2.2s cubic-bezier(0.4, 0.1, 0.2, 1) 0.2s;
    }
    :host-context(.js) .track:not(.is-visible) .flight {
      transform: translateX(-100%);
    }
    @media (prefers-reduced-motion: reduce) {
      .flight {
        transition: none;
      }
      :host-context(.js) .track:not(.is-visible) .flight {
        transform: none;
      }
    }
  `,
})
export class PathFlight {}
