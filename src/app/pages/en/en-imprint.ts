import { Component, inject } from '@angular/core';
import { PageIntro } from '../../shared/page-intro';
import { SeoService } from '../../core/seo.service';
import { SITE } from '../../core/site';

/**
 * /en/imprint – English translation of /impresszum. The Hungarian page is the
 * legally binding one; keep the two in sync and fill in every [BRACKET].
 */
@Component({
  selector: 'app-en-imprint',
  imports: [PageIntro],
  template: `
    <app-page-intro eyebrow="Legal information" title="Imprint" narrow />
    <div class="bg-soft">
      <article class="legal mx-auto flex max-w-[780px] flex-col gap-4 px-gutter py-section">
        <h2>Service provider</h2>
        <p>
          {{ site.owner }}, sole proprietor (egyéni vállalkozó)<br />
          Registered address: [SZÉKHELY CÍME]<br />
          Registration number: [EV NYILVÁNTARTÁSI SZÁM]<br />
          Tax number: [ADÓSZÁM]<br />
          E-mail: {{ site.email }}<br />
          Phone: {{ site.phoneDisplay }}
        </p>

        <h2>Hosting provider</h2>
        <p>
          Amazon Web Services EMEA SARL<br />
          Address: 38 Avenue John F. Kennedy, L-1855 Luxembourg<br />
          Web: aws.amazon.com
        </p>

        <h2>Copyright</h2>
        <p>
          The texts, design and source code of this site are the intellectual property of {{ site.owner }}. The source code is
          public on GitHub for portfolio purposes.
        </p>
        <p class="text-sm text-subtle">This is a translation; the Hungarian version (Impresszum) prevails.</p>
      </article>
    </div>
  `,
})
export class EnImprint {
  protected readonly site = SITE;

  constructor() {
    inject(SeoService).set({
      title: 'Imprint – RocketWeb',
      description: 'Service provider details and hosting provider of RocketWeb.',
      path: '/en/imprint',
    });
  }
}
