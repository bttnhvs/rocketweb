import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
/**
 * Contact – Netlify Forms + Cal.com. No backend, no secrets in the repo.
 */
@Component({
  selector: 'app-contact',
  imports: [RevealDirective],
  template: `
    <section id="kapcsolat" class="border-t border-line bg-soft">
      <div class="mx-auto grid max-w-page gap-12 px-gutter py-section md:grid-cols-2">
        <div appReveal="left" class="flex flex-col gap-5">
          <h2 class="m-0 text-4xl">Beszéljünk a weboldaladról</h2>
          <p class="m-0 text-muted">Írj üzenetet, vagy foglalj egy ingyenes online konzultációt. Egy munkanapon belül válaszolok.</p>
          <!--
            TODO: Netlify Forms
            <form name="kapcsolat" method="POST" data-netlify="true" netlify-honeypot="bot-field">
              <input type="hidden" name="form-name" value="kapcsolat" />
              name, email, message, consent checkbox (required) + link to /adatkezeles
            Tip: Signal Forms (stable in Angular 22) for validation.
          -->
        </div>
        <!-- TODO: Cal.com embed (load it only after cookie consent / on click to keep Lighthouse high) -->
        <div appReveal="right" class="grid min-h-[520px] place-items-center rounded-card border border-line bg-surface text-sm text-subtle">
          [Cal.com időpontfoglalás]
        </div>
      </div>
    </section>
  `,
})
export class ContactSection {

}
