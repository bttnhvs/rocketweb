import { Component, inject } from '@angular/core';
import { CaseStudiesSection } from '../../sections/case-studies';
import { ContactSection } from '../../sections/contact';
import { SeoService } from '../../core/seo.service';

/**
 * /munkaim – references as detailed case-study cards.
 * The home page keeps the compact "Munkáim" section and links here.
 */
@Component({
  selector: 'app-works-page',
  imports: [CaseStudiesSection, ContactSection],
  template: `
    <div class="mx-auto flex max-w-page flex-col gap-4 px-gutter pt-16 pb-10">
      <p class="m-0 text-sm font-semibold tracking-[0.08em] text-primary uppercase">Referenciák</p>
      <h1 class="m-0 text-[clamp(2.25rem,3.5vw,3.25rem)] font-bold">Munkáim<span class="text-berry">.</span></h1>
      <p class="m-0 max-w-[640px] text-[19px] text-muted">
        Valódi oldalak, valódi vállalkozásoknak – asztali gépen és telefonon is.
      </p>
    </div>
    <app-case-studies />
    <app-contact />
  `,
})
export class WorksPage {
  constructor() {
    inject(SeoService).set({
      title: 'Munkáim – weboldal referenciák – RocketWeb',
      description:
        'Elkészült weboldalak: színházi parókakészítő műhely és szegedi pénzügyi tanácsadó. Asztali és mobil nézet, élő linkkel.',
      path: '/munkaim',
    });
  }
}
