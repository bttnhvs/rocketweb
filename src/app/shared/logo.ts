import { Component, input } from '@angular/core';

/** RocketWeb logo: icon + wordmark. `iconOnly` shows just the rocket tile. */
@Component({
  selector: 'app-logo',
  template: `
    <span class="inline-flex items-center gap-2.5 font-display text-[22px] font-bold tracking-tight">
      <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" class="fill-primary" />
        <!-- Coloured "stars", same as public/favicon.svg -->
        <circle cx="14" cy="14" r="3" fill="#eaff00" />
        <circle cx="23" cy="9" r="1.8" fill="#8be9fd" />
        <circle cx="9" cy="25" r="1.8" fill="#ff2ec4" />
        <circle cx="51" cy="50" r="3" fill="#ff2ec4" />
        <circle cx="42" cy="56" r="1.8" fill="#eaff00" />
        <circle cx="56" cy="40" r="1.8" fill="#8be9fd" />
        <g transform="rotate(45 32 32)">
          <path d="M27 43 Q32 58 37 43 Z" class="fill-blush" />
          <path d="M24 35 L16 46 L25 43 Z M40 35 L48 46 L39 43 Z" fill="#fff" opacity=".75" />
          <path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" fill="#fff" />
          <circle cx="32" cy="25" r="5" class="fill-primary" />
        </g>
      </svg>
      @if (!iconOnly()) {
        <span>Rocket<span class="text-primary">Web</span></span>
      }
    </span>
  `,
})
export class Logo {
  readonly size = input(34);
  readonly iconOnly = input(false);
}
