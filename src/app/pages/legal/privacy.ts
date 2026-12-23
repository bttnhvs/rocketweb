import { PageIntro } from '../../shared/page-intro';
import { Component, inject } from '@angular/core';
import { SeoService } from '../../core/seo.service';
import { SITE } from '../../core/site';

/**
 * /adatkezeles – privacy notice (GDPR).
 * DRAFT template: every [BRACKET] must be filled in, and the text should be
 * checked by someone qualified before going live. This is not legal advice.
 */
@Component({
  selector: 'app-privacy',
  imports: [PageIntro],
  template: `
    <app-page-intro eyebrow="Jogi információk" title="Adatkezelési tájékoztató" narrow />
    <div class="bg-soft">
    <article class="legal mx-auto flex max-w-[780px] flex-col gap-4 px-gutter py-section">
      <p class="text-sm text-subtle">Hatályos: [DÁTUM]</p>

      <h2>1. Az adatkezelő</h2>
      <p>
        {{ site.owner }} egyéni vállalkozó ({{ site.name }})<br />
        Székhely: [SZÉKHELY CÍME]<br />
        Nyilvántartási szám: [EV NYILVÁNTARTÁSI SZÁM] · Adószám: [ADÓSZÁM]<br />
        E-mail: {{ site.email }} · Telefon: {{ site.phoneDisplay }}
      </p>

      <h2>2. Milyen adatokat, milyen célból kezelek?</h2>
      <h3>Kapcsolatfelvételi űrlap</h3>
      <ul>
        <li><strong>Adatok:</strong> név, e-mail-cím, telefonszám (ha megadod), az üzenet tartalma.</li>
        <li><strong>Cél:</strong> a megkeresésed megválaszolása, ajánlatadás.</li>
        <li><strong>Jogalap:</strong> a hozzájárulásod (GDPR 6. cikk (1) a)), amit az űrlap jelölőnégyzetével adsz meg.</li>
        <li>
          <strong>Hogyan:</strong> a weboldal az üzenetet nem tárolja: egyetlen e-mailként továbbítja a postafiókomba
          (Amazon Web Services, EU-régió). A rendszernaplóba személyes adat nem kerül.
        </li>
        <li><strong>Megőrzés:</strong> [pl. a megkeresés lezárásától számított 1 év], vagy a hozzájárulás visszavonásáig.</li>
      </ul>
      <h3>Időpontfoglalás</h3>
      <ul>
        <li><strong>Adatok:</strong> név, e-mail-cím, a választott időpont, opcionálisan megjegyzés.</li>
        <li><strong>Cél:</strong> az ingyenes konzultáció egyeztetése.</li>
        <li><strong>Jogalap:</strong> a hozzájárulásod (GDPR 6. cikk (1) a)), amit a foglalás jelölőnégyzetével adsz meg.</li>
        <li>
          <strong>Hogyan:</strong> a foglalás a szerveren keresztül a Google Naptáramba kerül, a Google pedig meghívót küld az
          e-mail-címedre. A megjegyzésed e-mailben kapom meg. A böngésződ közben nem kapcsolódik a Google Naptárhoz.
        </li>
        <li><strong>Megőrzés:</strong> [pl. a konzultációtól számított 1 év], vagy a hozzájárulás visszavonásáig.</li>
      </ul>
      <h3>Szerződéskötés, számlázás</h3>
      <p>
        Megrendelés esetén a szerződés teljesítéséhez szükséges adatokat (GDPR 6. cikk (1) b)), a számlázási adatokat pedig
        a számviteli törvény alapján 8 évig őrzöm (GDPR 6. cikk (1) c)).
      </p>

      <h2>3. Adatfeldolgozók</h2>
      <ul>
        <li>
          <strong>Amazon Web Services EMEA SARL</strong> – tárhely (S3, CloudFront), az űrlapüzenet e-mailként való
          továbbítása és a foglalás feldolgozása (Lambda, SES), EU-régióban (Stockholm). [CÍM – lásd aws.amazon.com/privacy]
        </li>
        <li><strong>Google</strong> (Gmail) – a postafiókom, ahová az űrlapüzenetek és a foglalások értesítői érkeznek. [Lásd policies.google.com/privacy]</li>
        <li><strong>Google</strong> (Google Naptár) – a lefoglalt időpontok, a meghívó és az online beszélgetés (Google Meet). [Lásd policies.google.com/privacy]</li>
        <li><strong>Google</strong> – a betűtípusok (Google Fonts) betöltése, ennek során az IP-címed a Google-höz kerül. [Lásd policies.google.com/privacy]</li>
      </ul>
      <p>Az USA-beli szolgáltatók esetében az adattovábbítás alapja [az EU–USA adatvédelmi keretrendszer / általános szerződési feltételek].</p>

      <h2>4. Sütik</h2>
      <p>
        Az oldal nem használ követő vagy reklámcélú sütiket. A böngésződben csak a választott téma (világos/sötét)
        tárolódik (localStorage), ezért süti-hozzájárulást sem kér.
      </p>

      <h2>5. A jogaid</h2>
      <ul>
        <li>hozzáférés az adataidhoz (GDPR 15. cikk),</li>
        <li>helyesbítés (16. cikk) és törlés (17. cikk),</li>
        <li>az adatkezelés korlátozása (18. cikk), adathordozhatóság (20. cikk), tiltakozás (21. cikk),</li>
        <li>a hozzájárulás bármikori visszavonása – ez nem érinti a korábbi adatkezelés jogszerűségét.</li>
      </ul>
      <p>Kérésedet a {{ site.email }} címre küldd; egy hónapon belül válaszolok.</p>

      <h2>6. Jogorvoslat</h2>
      <p>
        Panaszt tehetsz a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (NAIH, naih.hu), vagy bírósághoz fordulhatsz.
        Kérlek, előbb keress meg engem, hogy rendezhessük.
      </p>
    </article>
    </div>
  `,
})
export class Privacy {
  protected readonly site = SITE;

  constructor() {
    inject(SeoService).set({
      title: 'Adatkezelési tájékoztató – RocketWeb',
      description: 'Milyen adatokat kezel a RocketWeb, milyen célból és meddig, és milyen jogaid vannak.',
      path: '/adatkezeles',
    });
  }
}
