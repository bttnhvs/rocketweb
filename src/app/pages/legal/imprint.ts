import { PageIntro } from '../../shared/page-intro';
import { Component, inject } from '@angular/core';
import { SeoService } from '../../core/seo.service';
import { SITE } from '../../core/site';

/**
 * /impresszum – the details the Hungarian e-commerce act (Ekertv.) requires.
 * Every [BRACKET] must be filled in before going live.
 */
@Component({
  selector: 'app-imprint',
  imports: [PageIntro],
  template: `
    <app-page-intro eyebrow="Jogi információk" title="Impresszum" narrow />
    <div class="bg-soft">
    <article class="legal mx-auto flex max-w-[780px] flex-col gap-4 px-gutter py-section">

      <h2>Szolgáltató</h2>
      <p>
        {{ site.owner }} egyéni vállalkozó<br />
        Székhely: [SZÉKHELY CÍME]<br />
        Nyilvántartási szám: [EV NYILVÁNTARTÁSI SZÁM]<br />
        Adószám: [ADÓSZÁM]<br />
        E-mail: {{ site.email }}<br />
        Telefon: {{ site.phoneDisplay }}
      </p>

      <h2>Tárhelyszolgáltató</h2>
      <p>
        Amazon Web Services EMEA SARL<br />
        Cím: 38 Avenue John F. Kennedy, L-1855 Luxembourg<br />
        Web: aws.amazon.com
      </p>

      <h2>Szerzői jog</h2>
      <p>
        Az oldal szövegei, dizájnja és forráskódja {{ site.owner }} szellemi tulajdona. A forráskód nyilvános a GitHubon,
        portfólió céljából.
      </p>
    </article>
    </div>
  `,
})
export class Imprint {
  protected readonly site = SITE;

  constructor() {
    inject(SeoService).set({
      title: 'Impresszum – RocketWeb',
      description: 'A RocketWeb szolgáltatói adatai és tárhelyszolgáltatója.',
      path: '/impresszum',
    });
  }
}
