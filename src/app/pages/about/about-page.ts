import { SITE } from '../../core/site';
import { PageIntro } from '../../shared/page-intro';
import { Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RevealDirective } from '../../shared/reveal.directive';
import { ContactSection } from '../../sections/contact';
import { SeoService } from '../../core/seo.service';
import { PathFlight } from '../../shared/path-flight';
import { SocialLinks } from '../../shared/social-links';

/**
 * Career path, oldest first: two studies, two jobs. Same structure and similar text
 * length on every card. Only facts Bettina gave – no invented years or company names.
 */
const PATH = [
  { kind: 'Tanulmányok', title: 'Üzleti informatika', where: 'Alapdiploma (BSc) · Magyarország', text: 'Hogyan szolgálja a technológia egy vállalkozás céljait.' },
  { kind: 'Tanulmányok', title: 'Digital design', where: 'Mesterdiploma (MSc) · Anglia', text: 'Átlátható, szép és könnyen használható felületek tervezése.' },
  { kind: 'Munkatapasztalat', title: 'Tanácsadó cég', where: 'Webdesigner és fejlesztő · Itthon és külföldön', text: 'A megrendelő fejével gondolkodni: mi hozza a legtöbbet.' },
  { kind: 'Munkatapasztalat', title: 'Szoftverfejlesztő cég', where: 'Szoftverfejlesztő · Magyarország', text: 'Stabil, gyors és hosszú távon is megbízható webes rendszerek.', link: SITE.portfolio },
];

/** What matters to me in every project. */
const VALUES = [
  {
    title: 'Egyedi kód, nem sablon',
    text: 'Az oldalaidat saját kóddal építem, nem sablonból. Így szinte bármi megvalósítható, amire a vállalkozásodnak szüksége van.',
    icon: 'M8 6l-6 6 6 6M16 6l6 6-6 6',
  },
  {
    title: 'UI design',
    text: 'Átlátható, szép felület: a látogató első ránézésre megtalálja, amit keres, és könnyen eljut a kapcsolatfelvételig.',
    icon: 'M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.9 1.5-1.6 0-1-.8-1.4-.8-2.4 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z',
  },
  {
    title: 'Biztonság',
    text: 'Biztonságos, karbantartott kód és tárhely: a te adataid és az ügyfeleid adatai is védve vannak.',
    icon: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3Z',
  },
  {
    title: 'SEO, ami ügyfelet hoz',
    text: 'Ismerem a praktikákat, hogy az oldalad jó helyen legyen a Google-ben. Mert egy weboldal akkor jó, ha ügyfeleket és bevételt hoz.',
    icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-4.35-4.35',
  },
  {
    title: 'Gyors és mobilbarát',
    text: 'A látogatók többsége telefonról érkezik. Az oldalad gyorsan betölt és minden kijelzőn jól használható, ezt a Google is jutalmazza.',
    icon: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  },
  {
    title: 'Online marketing',
    text: 'Az oldal a marketinged központja. Segítek, hogy a Google Cégprofilod és a közösségi médiád ide vezesse az érdeklődőket, és lásd, mi működik.',
    icon: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1ZM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14',
  },
];

/**
 * /rolam – the longer "about me" page: intro with photo, career path,
 * values, how we work together (with or without a ready idea), contact.
 * The home page keeps the short about section and links here.
 */
@Component({
  selector: 'app-about-page',
  imports: [NgOptimizedImage, RevealDirective, ContactSection, SocialLinks, PageIntro, PathFlight],
  template: `
    <app-page-intro
      class="intro-rise"
      eyebrow="Rólam"
      title="Szia, Bettina vagyok"
      intro="Weboldalakat építek kis- és középvállalkozásoknak – szépet, biztonságosat, ügyfélhozót."
    />

    <!-- Bio with photo -->
    <section class="bg-soft">
    <div class="mx-auto grid max-w-page items-center gap-12 px-gutter py-section md:grid-cols-[1fr_auto]">
      <div class="flex max-w-[640px] flex-col gap-5">
        <p class="m-0 text-[19px] text-muted">
          Szoftverfejlesztő vagyok. Üzleti informatikát tanultam itthon, digital designt Angliában. Tanácsadó cégnél
          webdesignerként és fejlesztőként dolgoztam itthon és külföldön, majd szoftverfejlesztőként egy fejlesztőcégnél. Ezt a tudást hozom a te oldaladba is. Fejlesztői munkáimat a
          <a [href]="site.portfolio" target="_blank" rel="noopener" class="font-semibold text-primary">bettinahevesi.com</a> oldalon találod.
        </p>
        <!-- Two tag groups: what the client gets, and the professional toolkit. -->
        @for (group of tagGroups; track group.label) {
          <div class="flex flex-col gap-2">
            <p class="m-0 text-xs font-bold tracking-[0.12em] text-subtle uppercase">{{ group.label }}</p>
            <ul class="m-0 flex list-none flex-wrap gap-2 p-0 text-sm" [attr.aria-label]="group.label">
              @for (tag of group.tags; track tag) {
                <li class="rounded-full px-3 py-1.5 font-semibold" [class]="group.soft ? 'border border-line bg-surface text-primary' : 'border border-line-strong text-muted'">{{ tag }}</li>
              }
            </ul>
          </div>
        }
        <div class="flex flex-wrap items-center gap-4">
          <a href="/rolam#kapcsolat" class="self-start rounded-full btn-primary px-6 py-3.5 font-semibold no-underline">Beszéljünk!</a>
          <app-social-links />
        </div>
      </div>
      <div appReveal="rise" class="relative mx-auto w-full max-w-[340px]">
        <img
          ngSrc="/images/bettina.jpg"
          width="800"
          height="1000"
          priority
          alt="Bettina, webfejlesztő"
          class="relative block h-auto w-full rounded-card border border-line object-cover"
        />
      </div>
    </div>
    </section>

    <!-- Career path -->
    <section class="space-dots bg-band text-[#eaf4f5] [--dots-size:560px_420px]">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">Az utam<span class="text-blush">.</span></h2>
        <app-path-flight />
        <ol class="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
          @for (step of path; track step.title; let i = $index) {
            <li appReveal class="sm:max-lg:even:delay-120 lg:nth-2:delay-200 lg:nth-3:delay-400 lg:nth-4:delay-600 relative flex flex-col gap-2 rounded-card border border-[#1b5361] bg-[#0f3540]/70 p-6">
              <div class="flex items-center justify-between gap-3">
                <span class="grid size-9 place-items-center rounded-full bg-[#3fd0c4] font-display text-sm font-bold text-[#0b2a33]" aria-hidden="true">
                  {{ i + 1 }}
                </span>
                <span class="rounded-full border border-[#3fd0c4]/50 px-2.5 py-1 text-xs font-semibold text-[#7fd6df]">{{ step.kind }}</span>
              </div>
              <p class="m-0 mt-2 text-sm font-semibold tracking-wide text-blush">{{ step.where }}</p>
              <h3 class="m-0 text-xl">{{ step.title }}</h3>
              <p class="m-0 text-[15px] text-[#c5dadf]">{{ step.text }}</p>
              @if (step.link) {
                <a [href]="step.link" target="_blank" rel="noopener" class="mt-auto pt-2 text-sm font-semibold text-[#3fd0c4]">
                  Fejlesztői portfólióm ↗<span class="sr-only"> (új lapon nyílik)</span>
                </a>
              }
            </li>
          }
        </ol>
      </div>
    </section>

    <!-- Values -->
    <section class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
      <div class="flex flex-col gap-3">
        <h2 appReveal class="m-0 text-4xl">Ami fontos nekem</h2>
        <p class="m-0 max-w-[640px] text-muted">Hat dolog, amire minden oldalnál figyelek.</p>
      </div>
      <div class="grid gap-6 sm:grid-cols-2">
        @for (v of values; track v.title; let i = $index) {
          <article [appReveal]="i % 2 ? 'right' : 'left'" class="flex gap-5 rounded-card border border-line bg-surface p-7">
            <span class="grid size-12 shrink-0 place-items-center rounded-full bg-soft text-primary" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path [attr.d]="v.icon" />
              </svg>
            </span>
            <div class="flex flex-col gap-2">
              <h3 class="m-0 text-xl">{{ v.title }}</h3>
              <p class="m-0 text-[15px] text-muted">{{ v.text }}</p>
            </div>
          </article>
        }
      </div>
    </section>

    <!-- Working together -->
    <section class="bg-soft">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">Hogyan dolgozunk együtt?</h2>
        <div class="grid gap-6 md:grid-cols-2">
          <article appReveal="left" class="flex flex-col gap-3 rounded-card border border-line bg-surface p-8">
            <p class="m-0 text-xs font-bold tracking-[0.14em] text-berry uppercase">Ha még nem tudod pontosan</p>
            <h3 class="m-0 text-2xl">Együtt kitaláljuk</h3>
            <p class="m-0 text-muted">
              Nem baj, ha nem tudod pontosan, mit szeretnél. Segítek kitalálni: adok javaslatokat,
              vagy együtt ötletelünk, amíg összeáll, mi lenne a legjobb a vállalkozásodnak.
            </p>
          </article>
          <article appReveal="right" class="flex flex-col gap-3 rounded-card border border-line bg-surface p-8">
            <p class="m-0 text-xs font-bold tracking-[0.14em] text-berry uppercase">Ha van kész elképzelésed</p>
            <h3 class="m-0 text-2xl">Megvalósítom</h3>
            <p class="m-0 text-muted">
              Szuper! Átbeszéljük, és megvalósítom. Ha látok valamit, amivel még jobb lehet az oldal – például a
              Google-ben vagy telefonon –, javaslom, de a döntés mindig a tiéd.
            </p>
          </article>
        </div>
      </div>
    </section>

    <app-contact />
  `,
})
export class AboutPage {
  protected readonly tagGroups = [
    {
      label: 'Amit kapsz',
      soft: true,
      tags: ['Egyedi dizájn', 'SEO', 'Mobilbarát', 'Gyors betöltés', 'Biztonság', 'Online foglalás', 'Kétnyelvű oldal'],
    },
    { label: 'Szakmai eszköztár', soft: false, tags: ['Angular', 'TypeScript', 'UI/UX design', 'Akadálymentesség'] },
  ];
  protected readonly site = SITE;
  protected readonly path = PATH;
  protected readonly values = VALUES;

  constructor() {
    inject(SeoService).set({
      title: 'Rólam – Bettina, webfejlesztő – RocketWeb',
      description:
        'Üzleti informatika (BSc), digital design (MSc, Anglia), tanácsadás itthon és külföldön, szoftverfejlesztés. Egyedi kóddal építek gyors, biztonságos, ügyfélszerző weboldalakat.',
      path: '/rolam',
      alternates: { hu: '/rolam', en: '/en/about' },
    });
  }
}
