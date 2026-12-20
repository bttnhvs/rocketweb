import { PageIntro } from '../../shared/page-intro';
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
  imports: [PageIntro, CaseStudiesSection, ContactSection],
  template: `
    <app-page-intro
      eyebrow="Referenciák"
      title="Munkáim"
      intro="Valódi oldalak, valódi vállalkozásoknak – asztali gépen és telefonon is."
    />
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
      alternates: { hu: '/munkaim', en: '/en/work' },
    });
  }
}
