import { Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RevealDirective } from '../shared/reveal.directive';
/**
 * "Szia, Bettina vagyok" – text and photo.
 * The photo sits on a soft petrol → berry backdrop so it belongs to the page in
 * both themes. Swap `public/images/bettina.jpg` for a transparent cut-out later
 * (same 4:5 ratio) and the backdrop will show around the figure.
 */
@Component({
  selector: 'app-about',
  imports: [NgOptimizedImage, RevealDirective],
  template: `
    <section class="border-y border-line bg-surface">
      <div class="mx-auto grid max-w-page items-center gap-16 px-gutter py-section md:grid-cols-2">
        <div appReveal="left" class="relative w-full max-w-[420px] justify-self-center md:justify-self-start">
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
            class="relative h-auto w-full rounded-card border border-line object-cover"
          />
        </div>
        <div appReveal="right" class="flex flex-col gap-5">
          <h2 class="m-0 text-4xl">Szia, Bettina vagyok.</h2>
          <p class="m-0 text-muted">
            Szoftverfejlesztő vagyok, nemzetközi tapasztalattal: Angliában és itthon is nagy cégek webes alkalmazásain
            dolgoztam. Ugyanazzal a minőséggel építem a kisvállalkozások oldalait: gyors, biztonságos és könnyen bővíthető kóddal.
          </p>
          <p class="m-0 text-muted">Velem közvetlenül beszélsz, nem ügynökséggel. Érthetően elmagyarázom, mit miért javaslok.</p>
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
  protected readonly tags = ['Angular', 'SEO', 'Akadálymentesség', 'Magyar · English'];
}
