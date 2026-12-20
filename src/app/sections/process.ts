import { Component, computed, input } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import steps from '../data/steps.json';
import { Step } from '../models/content';

/**
 * "Hogyan dolgozom" – 4 steps. Numbered badge + coloured top border,
 * alternating primary / berry. Native <ol>, so screen readers announce "1 of 4".
 */
const STEPS_EN: Step[] = [
  { title: 'Consultation', text: 'A free call: I get to know your business and your goals.' },
  { title: 'Plan & quote', text: 'Site map, fixed price and deadline in writing.' },
  { title: 'Design & build', text: 'Weekly progress updates – you give feedback.' },
  { title: 'Launch & handover', text: 'Going live, Google setup, a short training.' },
];

@Component({
  selector: 'app-process',
  imports: [RevealDirective],
  template: `
    <section id="folyamat" class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
      <h2 appReveal class="m-0 text-4xl">{{ lang() === 'en' ? 'How I work' : 'Hogyan dolgozom' }}</h2>
      <ol class="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
        @for (s of steps(); track s.title; let i = $index) {
          <li
            appReveal
            class="flex flex-col gap-2.5 border-t-[3px] pt-5"
            [class]="i % 2 ? 'border-berry' : 'border-primary'"
            [style.transition-delay]="i * 140 + 'ms'"
          >
            <span
              class="self-start rounded-[10px] px-3 py-1.5 font-display text-[15px] font-bold text-on-primary"
              [class]="i % 2 ? 'bg-berry' : 'bg-primary'"
              aria-hidden="true"
              >0{{ i + 1 }}</span
            >
            <span class="font-display text-[21px] font-semibold">{{ s.title }}</span>
            <span class="text-[15px] text-muted">{{ s.text }}</span>
          </li>
        }
      </ol>
    </section>
  `,
})
export class ProcessSection {
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly steps = computed<Step[]>(() => (this.lang() === 'en' ? STEPS_EN : steps));
}
