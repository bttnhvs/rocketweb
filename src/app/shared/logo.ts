import { Component, input } from '@angular/core';

/**
 * RocketWeb logo: icon + wordmark. `iconOnly` shows just the rocket tile.
 * Inside a link it shows that it is clickable: on hover/focus the rocket moves up
 * and a line runs in under the name (:host-context looks at the link around it).
 */
@Component({
  selector: 'app-logo',
  template: `
    <span class="inline-flex items-center gap-2.5 font-display text-[22px] font-bold tracking-tight">
      <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" class="fill-primary" />
        <g class="rocket"><g transform="rotate(45 32 32)">
          <path d="M27 43 Q32 58 37 43 Z" class="fill-blush" />
          <path d="M24 35 L16 46 L25 43 Z M40 35 L48 46 L39 43 Z" fill="#fff" opacity=".75" />
          <path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" fill="#fff" />
          <circle cx="32" cy="25" r="5" class="fill-primary" />
        </g></g>
      </svg>
      @if (!iconOnly()) {
        <span class="name">Rocket<span class="text-primary">Web</span></span>
      }
    </span>
  `,
  styles: `
    .rocket { transition: transform 0.3s ease; }
    .name {
      padding-bottom: 2px;
      background: linear-gradient(var(--berry), var(--berry)) 0 100% / 0 2px no-repeat;
      transition: background-size 0.3s ease;
    }
    :host-context(a:hover) .rocket, :host-context(a:focus-visible) .rocket { transform: translate(5px, -5px); }
    :host-context(a:hover) .name, :host-context(a:focus-visible) .name { background-size: 100% 2px; }
    @media (prefers-reduced-motion: reduce) {
      .rocket, .name { transition: none; }
      :host-context(a) .rocket { transform: none !important; }
    }
  `,
})
export class Logo {
  readonly size = input(34);
  readonly iconOnly = input(false);
}
