import { Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RevealDirective } from '../shared/reveal.directive';
/**
 * "Szia, Bettina vagyok" – text and photo.
 * Photo: public/images/bettina.jpg (800×1000, light teal background to match
 * the palette), with an offset petrol → berry backdrop behind it.
 */
@Component({
  selector: 'app-about',
  imports: [NgOptimizedImage, RevealDirective],
  template: `
    <section id="rolam" class="border-y border-line bg-surface">
      <div class="mx-auto grid max-w-page items-stretch gap-16 px-gutter py-section md:grid-cols-[auto_1fr]">
        <!-- From md up the photo is taken out of the flow (absolute), so the row height comes
             from the text and the photo fills exactly that height (object-cover). -->
        <div appReveal="left" class="relative w-full max-w-[420px] justify-self-center md:aspect-[4/5] md:w-auto md:justify-self-start">
          <!-- Decorative backdrop, offset behind the photo. -->
          <div
            class="absolute inset-0 translate-x-4 translate-y-4 rounded-card bg-gradient-to-br from-primary/25 to-berry/25"
            aria-hidden="true"
          ></div>
          <img
            ngSrc="/images/bettina.jpg"
            width="800"
            height="1000"
            alt="Bettina, webfejlesztő"
            class="relative block h-auto w-full rounded-card border border-line object-cover object-[50%_20%] md:absolute md:inset-0 md:h-full"
          />
        </div>
        <div appReveal="right" class="flex max-w-[620px] flex-col justify-center gap-5">
          <h2 class="m-0 text-4xl">Szia, Bettina vagyok.</h2>
          <p class="m-0 text-muted">
            Szoftverfejlesztő vagyok. Üzleti informatikát tanultam itthon, digital designt Angliában (MSc). Tanácsadó cégnél
            webdesignerként és fejlesztőként dolgoztam itthon és külföldön, majd szoftverfejlesztőként egy fejlesztőcégnél. Ezzel a tudással építem a kisvállalkozások oldalait: gyors, biztonságos és könnyen bővíthető kóddal.
          </p>
          <p class="m-0 text-muted">Velem közvetlenül beszélsz, nem ügynökséggel. Érthetően elmagyarázom, mit miért javaslok.</p>
          <a href="/rolam" class="self-start font-semibold text-primary underline-offset-4 hover:underline">Bővebben rólam →</a>
          <ul class="m-0 flex list-none flex-wrap gap-2.5 p-0 text-sm">
            @for (tag of tags; track tag) {
              <li class="rounded-full bg-soft px-3 py-1.5 font-semibold text-primary">{{ tag }}</li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class AboutSection {
  protected readonly tags = ['Egyedi dizájn', 'SEO', 'Mobilbarát', 'Gyors betöltés', 'Biztonság', 'Online foglalás', 'Kétnyelvű oldal'];
}
