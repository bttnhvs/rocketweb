import { Component, input } from '@angular/core';
import { SITE } from '../core/site';

/**
 * E-mail + LinkedIn + WhatsApp as round icon links (same size as the theme toggle).
 * WhatsApp: https://wa.me/<number without +> opens a chat with SITE.phone –
 * no extra service, nothing is sent from this site.
 * tone="dark": for dark backgrounds (footer).
 */
@Component({
  selector: 'app-social-links',
  template: `
    <ul class="m-0 flex list-none items-center gap-2.5 p-0">
      <li>
        <a
          [href]="'mailto:' + site.email"
          [attr.aria-label]="'E-mail: ' + site.email"
          [attr.title]="site.email"
          class="grid size-11 place-items-center rounded-full no-underline"
          [class]="tone() === 'dark' ? darkClass : 'btn-icon'"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
          </svg>
        </a>
      </li>
      <li>
        <a
          [href]="site.linkedin"
          target="_blank"
          rel="noopener"
          aria-label="LinkedIn-profilom (új lapon nyílik)"
          class="grid size-11 place-items-center rounded-full no-underline"
          [class]="tone() === 'dark' ? darkClass : 'btn-icon'"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path
              d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45Z"
            />
          </svg>
        </a>
      </li>
      <li>
        <a
          [href]="whatsapp"
          target="_blank"
          rel="noopener"
          aria-label="Írj nekem WhatsAppon (új lapon nyílik)"
          class="grid size-11 place-items-center rounded-full no-underline"
          [class]="tone() === 'dark' ? darkClass : 'btn-icon'"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
            <!-- speech bubble with a tail bottom-left -->
            <path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.6l-4.5.9Z" />
            <!-- phone handset -->
            <path
              fill="currentColor"
              stroke="none"
              d="M9.2 7.6c.3-.3.7-.3.9 0l1 1.5c.2.3.1.6-.1.8l-.5.5c.4.9 1.2 1.8 2.2 2.3l.5-.5c.2-.2.6-.3.8-.1l1.5 1c.3.2.3.6 0 .9l-.7.7c-.5.5-1.3.6-2 .3-2-.9-3.5-2.4-4.4-4.4-.3-.7-.2-1.5.3-2l.5-.5Z"
            />
          </svg>
        </a>
      </li>
    </ul>
  `,
})
export class SocialLinks {
  readonly tone = input<'light' | 'dark'>('light');

  protected readonly site = SITE;
  protected readonly whatsapp = `https://wa.me/${SITE.phone.replace(/\D/g, '')}`;
  protected readonly darkClass =
    'border border-[#1b5361] text-[#eaf4f5] transition-colors hover:border-blush hover:text-blush';
}
