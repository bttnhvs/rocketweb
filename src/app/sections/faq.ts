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
 * - The questions slide in one after the other on scroll (RevealDirective); in an opened answer
 *   the sentences fade in one by one (--i = sentence number).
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

    /*
     * Keyframes, not transitions: a closed answer is not rendered (content-visibility), so on
     * opening there is no previous state a transition could start from.
     * Sentences only fade: inline text can't be moved with transform.
     */
    details[open] .answer {
      animation: answer-in 0.4s ease;
    }
    details[open] .sentence {
      animation: sentence-in 0.5s ease calc(0.1s + var(--i) * 0.22s) backwards;
    }
    @keyframes answer-in {
      from {
        transform: translateY(-6px);
      }
    }
    @keyframes sentence-in {
      from {
        opacity: 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      details::details-content,
      .chevron {
        transition: none;
      }
    }
  `,
  template: `
    <section [id]="lang() === 'en' ? 'faq' : 'gyik'" class="border-t border-line bg-soft">
      <div class="mx-auto flex max-w-[860px] flex-col gap-8 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">{{ lang() === 'en' ? 'Frequently asked questions' : 'Gyakori kérdések' }}</h2>
        <div>
          @for (q of items(); track q.question; let i = $index) {
            <details appReveal [style.transition-delay]="i * 90 + 'ms'" class="border-b border-line">
              <summary
                class="flex items-center justify-between gap-6 py-5 font-display text-[19px] font-semibold transition-colors hover:text-primary"
              >
                {{ q.question }}
                <svg class="chevron size-5 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <p class="answer m-0 pb-5 text-muted">
                @for (s of q.sentences; track $index) {<span class="sentence" [style.--i]="$index">{{ s }}</span>}
              </p>
            </details>
          }
        </div>
      </div>
    </section>
  `,
})
export class FaqSection {
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly items = computed(() =>
    (this.lang() === 'en' ? faqEn : faq).map((q: FaqItem) => ({
      question: q.question,
      // Each piece keeps its closing punctuation and space, so together they are the exact answer.
      sentences: q.answer.match(/[^.!?]+[.!?]*\s*/g) ?? [q.answer],
    })),
  );
}
