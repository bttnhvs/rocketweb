import { Component, computed, input } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import faq from '../data/faq.json';
import faqEn from '../data/faq.en.json';
import { FaqItem } from '../models/content';
/**
 * FAQ – native <details>, already accessible (keyboard, screen readers, find-in-page).
 * The same faq.json feeds the FAQPage JSON-LD on the home page (SeoService).
 *
 * Open/close animation is pure CSS, no JS:
 * - `::details-content` is the box holding everything except <summary>.
 * - `interpolate-size: allow-keywords` lets `block-size` transition 0 → auto.
 * - `content-visibility ... allow-discrete` keeps the content rendered until
 *   the closing transition has finished.
 * Browsers without `::details-content` (e.g. older Firefox) ignore these rules
 * and simply open instantly – progressive enhancement.
 */
@Component({
  selector: 'app-faq',
  imports: [RevealDirective],
  styles: `
    details {
      interpolate-size: allow-keywords;
    }
    details::details-content {
      block-size: 0;
      overflow: hidden;
      transition:
        block-size 0.35s ease,
        content-visibility 0.35s allow-discrete;
    }
    details[open]::details-content {
      block-size: auto;
    }

    summary {
      list-style: none;
    }
    summary::-webkit-details-marker {
      display: none;
    }

    .chevron {
      transition: rotate 0.3s ease;
    }
    details[open] .chevron {
      rotate: 180deg;
    }

    .answer {
      opacity: 0;
      translate: 0 -6px;
      transition:
        opacity 0.3s ease,
        translate 0.3s ease;
    }
    details[open] .answer {
      opacity: 1;
      translate: 0 0;
    }

    @media (prefers-reduced-motion: reduce) {
      details::details-content,
      .chevron,
      .answer {
        transition: none;
      }
    }
  `,
  template: `
    <section [id]="lang() === 'en' ? 'faq' : 'gyik'" class="border-t border-line bg-soft">
      <div class="mx-auto flex max-w-[860px] flex-col gap-8 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">{{ lang() === 'en' ? 'Frequently asked questions' : 'Gyakori kérdések' }}</h2>
        <div>
          @for (q of items(); track q.question) {
            <details class="border-b border-line">
              <summary
                class="flex items-center justify-between gap-6 py-5 font-display text-[19px] font-semibold transition-colors hover:text-primary"
              >
                {{ q.question }}
                <svg class="chevron size-5 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <p class="answer m-0 pb-5 text-muted">{{ q.answer }}</p>
            </details>
          }
        </div>
      </div>
    </section>
  `,
})
export class FaqSection {
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly items = computed<FaqItem[]>(() => (this.lang() === 'en' ? faqEn : faq));
}
