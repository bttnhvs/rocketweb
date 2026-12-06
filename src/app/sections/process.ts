import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
import steps from '../data/steps.json';
import { Step } from '../models/content';
/**
 * "Hogyan dolgozom" – 4 steps from data/steps.json.
 */
@Component({
  selector: 'app-process',
  imports: [RevealDirective],
  template: `
    <section id="folyamat" class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
      <h2 appReveal class="m-0 text-4xl">Hogyan dolgozom</h2>
      <ol class="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
        @for (s of steps; track s.title; let i = $index) {
          <!-- TODO: numbered badge (alternate primary/berry), coloured top border -->
          <li appReveal class="flex flex-col gap-2.5 border-t-[3px] border-primary pt-5">
            <span class="font-display text-[15px] font-bold text-primary">0{{ i + 1 }}</span>
            <span class="font-display text-[21px] font-semibold">{{ s.title }}</span>
            <span class="text-[15px] text-muted">{{ s.text }}</span>
          </li>
        }
      </ol>
    </section>
  `,
})
export class ProcessSection {
  protected readonly steps: Step[] = steps;
}
