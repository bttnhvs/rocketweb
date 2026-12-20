import { Component, inject } from '@angular/core';
import { SeoService, professionalServiceSchema } from '../../core/seo.service';
import { SITE } from '../../core/site';
import { formatHuf } from '../../shared/format';
import packages from '../../data/packages.json';
import { Package } from '../../models/content';

/**
 * /en – English landing page (one page, separate route + hreflang).
 * Chosen over Angular i18n: the audience is mainly Hungarian, an English
 * overview is enough for international clients and recruiters, and it keeps
 * one build. Prices stay in HUF (the business is Hungarian).
 */
@Component({
  selector: 'app-en-home',

  template: `
    <section class="mx-auto flex max-w-page flex-col gap-6 px-gutter py-section">
      <p class="m-0 text-sm font-semibold tracking-[0.08em] text-primary uppercase">Web design · Budapest</p>
      <h1 class="m-0 max-w-[820px] text-[clamp(2.25rem,3.5vw,3.25rem)] font-bold">
        Websites that <mark class="bg-blush/70 px-1 text-inherit">bring in clients</mark> for small businesses.
      </h1>
      <p class="m-0 max-w-[640px] text-[19px] text-muted">
        Fast, mobile-friendly websites that Google can find – built by a software developer with a digital design MSc from the UK and consulting
        experience in Hungary and abroad. Fixed price, live in two weeks, in English and Hungarian.
      </p>
      <div class="flex flex-wrap gap-3">
        <a href="#contact" class="rounded-full btn-primary px-6 py-4 font-semibold no-underline">Book a free call</a>
        <a href="#packages" class="rounded-full btn-outline px-6 py-[15px] font-semibold no-underline">Packages &amp; prices</a>
      </div>
    </section>

    <section id="packages" class="border-y border-line bg-surface">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <div class="flex flex-col gap-3">
          <h2 class="m-0 text-4xl">Packages</h2>
          <p class="m-0 max-w-[600px] text-muted">Pay monthly with no setup fee (min. 12 months, the site is yours after 24), or pay once.</p>
        </div>
        <div class="grid gap-6 md:grid-cols-3">
          @for (p of items; track p.id; let i = $index) {
            <article class="flex flex-col gap-3 rounded-card bg-surface p-8"
                     [class]="p.featured ? 'border-2 border-primary' : 'border border-line'">
              <h3 class="m-0 text-[26px]">{{ en[i].name }}</h3>
              <p class="m-0 text-[15px] text-muted">{{ en[i].description }}</p>
              <p class="m-0 font-display text-3xl font-bold">
                {{ price(p.monthly) }} <span class="text-[15px] font-medium text-subtle">/ month</span>
              </p>
              <p class="m-0 text-[13px] text-subtle">or {{ price(p.oneTime) }} one-off · {{ en[i].delivery }}</p>
            </article>
          }
        </div>
      </div>
    </section>

    <section id="work" class="bg-band text-[#eaf4f5]">
      <div class="mx-auto flex max-w-page flex-col gap-4 px-gutter py-section">
        <h2 class="m-0 text-4xl">Work<span class="text-blush">.</span></h2>
        <p class="m-0 max-w-[640px] text-[#c5dadf]">
          Endrődy Wigs – a bilingual website for a theatrical wig workshop in Szeged: rococo wigs, an Etsy shop and workshops
          in one place.
        </p>
        <a href="https://e-hajmuvek.netlify.app/" target="_blank" rel="noopener" class="self-start font-semibold text-blush">
          See the live site →<span class="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </section>

    <section id="process" class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
      <h2 class="m-0 text-4xl">How I work</h2>
      <ol class="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
        @for (s of steps; track s.title; let i = $index) {
          <li class="flex flex-col gap-2.5 border-t-[3px] pt-5" [class]="i % 2 ? 'border-berry' : 'border-primary'">
            <span class="font-display text-[21px] font-semibold">{{ s.title }}</span>
            <span class="text-[15px] text-muted">{{ s.text }}</span>
          </li>
        }
      </ol>
    </section>

    <section id="contact" class="border-t border-line bg-soft">
      <div class="mx-auto flex max-w-page flex-col gap-4 px-gutter py-section">
        <h2 class="m-0 text-4xl">Let's talk about your website</h2>
        <p class="m-0 max-w-[600px] text-muted">Write me an email or call – I reply within one working day.</p>
        <p class="m-0 flex flex-wrap gap-6 text-lg">
          <a [href]="'mailto:' + site.email" class="font-semibold text-primary">{{ site.email }}</a>
          <a [href]="'tel:' + site.phone" class="font-semibold text-primary">{{ site.phoneDisplay }}</a>
        </p>
      </div>
    </section>
  `,
})
export class EnHome {
  protected readonly site = SITE;
  protected readonly items = packages as Package[];
  protected readonly price = formatHuf;

  /** English texts for the packages, in the same order as packages.json. */
  protected readonly en = [
    { name: 'Start', description: 'A one-page site, if you are just starting out.', delivery: '1–2 weeks' },
    { name: 'Business', description: 'For when you want your website to bring new clients.', delivery: '2–3 weeks' },
    { name: 'Pro', description: 'For growing companies, in several languages.', delivery: '3–4 weeks' },
  ];

  protected readonly steps = [
    { title: 'Consultation', text: 'A free call: I get to know your business and your goals.' },
    { title: 'Plan & quote', text: 'Site map, fixed price and deadline in writing.' },
    { title: 'Design & build', text: 'Weekly progress updates – you give feedback.' },
    { title: 'Launch & handover', text: 'Going live, Google setup, a short training.' },
  ];

  constructor() {
    inject(SeoService).set({
      title: 'Web design for small businesses in Budapest – RocketWeb',
      description:
        'Fast, mobile-friendly websites for small businesses, built by a developer with a UK design degree. Fixed price, live in two weeks.',
      path: '/en',
      lang: 'en',
      alternates: { hu: '/', en: '/en' },
      jsonLd: [professionalServiceSchema()],
    });
  }
}
