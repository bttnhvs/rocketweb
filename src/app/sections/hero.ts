import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';
/**
 * Hero – text is ready, the right column is yours.
 * TODO: rebuild the laptop/phone mockup with the animated rocket
 *       (keyframes: launch, hover, flick, puff) from the design.
 */
@Component({
  selector: 'app-hero',
  imports: [RevealDirective],
  template: `
    <section id="top" class="mx-auto grid max-w-page items-center gap-16 px-gutter py-section md:grid-cols-2">
      <div appReveal="left" class="flex flex-col gap-6">
        <p class="m-0 text-sm font-semibold tracking-[0.08em] text-primary uppercase">Weboldal készítés Budapest</p>
        <h1 class="m-0 text-[clamp(2.25rem,3.5vw,3.25rem)] font-bold">
          Weboldal, ami <mark class="bg-blush/70 px-1 text-inherit">ügyfelet hoz</mark> a vállalkozásodnak.
        </h1>
        <p class="m-0 max-w-[520px] text-[19px] text-muted">
          Gyors, mobilbarát és a Google-ben is megtalálható oldalak kis- és középvállalkozásoknak. Fix ár, két hét alatt élesben.
        </p>
        <div class="flex flex-wrap gap-3">
          <a href="#kapcsolat" class="rounded-[10px] bg-primary px-6 py-4 font-semibold text-on-primary no-underline">Foglalj konzultációt</a>
          <a href="#csomagok" class="rounded-[10px] border-[1.5px] border-text px-6 py-[15px] font-semibold text-text no-underline">Csomagok és árak</a>
        </div>
        <p class="m-0 text-sm text-subtle">Vagy hívj: <a href="tel:+36000000000" class="font-semibold text-text">[TELEFONSZÁM]</a></p>
      </div>

      <!-- TODO (you): laptop + phone frames with the rocket animation from the design (Letisztult artboard). -->
      <div class="h-[440px] rounded-card border border-line bg-soft" aria-hidden="true"></div>
    </section>
  `,
})
export class Hero {

}
