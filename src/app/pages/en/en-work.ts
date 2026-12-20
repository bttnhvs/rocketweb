import { Component, inject } from '@angular/core';
import { PageIntro } from '../../shared/page-intro';
import { CaseStudiesSection } from '../../sections/case-studies';
import { EnContact } from './en-contact';
import { SeoService } from '../../core/seo.service';

/** /en/work – English pair of /munkaim. */
@Component({
  selector: 'app-en-work',
  imports: [PageIntro, CaseStudiesSection, EnContact],
  template: `
    <app-page-intro eyebrow="References" title="My work" intro="Real websites for real businesses – on desktop and on the phone." />
    <app-case-studies lang="en" />
    <app-en-contact />
  `,
})
export class EnWork {
  constructor() {
    inject(SeoService).set({
      title: 'My work – website references – RocketWeb',
      description: 'Finished websites: a theatrical wig workshop and a financial advisor in Szeged. Desktop and mobile view, with live links.',
      path: '/en/work',
      lang: 'en',
      alternates: { hu: '/munkaim', en: '/en/work' },
    });
  }
}
