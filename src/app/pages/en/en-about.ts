import { Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { PageIntro } from '../../shared/page-intro';
import { PathFlight } from '../../shared/path-flight';
import { RevealDirective } from '../../shared/reveal.directive';
import { SocialLinks } from '../../shared/social-links';
import { ContactSection } from '../../sections/contact';
import { SeoService } from '../../core/seo.service';
import { SITE } from '../../core/site';

/** Same facts as /rolam (only what Bettina gave – no invented years or company names). */
const PATH = [
  { kind: 'Studies', title: 'Business IT', where: 'BSc · Hungary', text: 'How technology serves the goals of a business.' },
  { kind: 'Studies', title: 'Digital design', where: 'MSc · United Kingdom', text: 'Designing clear, beautiful and easy-to-use interfaces.' },
  { kind: 'Work', title: 'Consulting firm', where: 'Web designer and developer · Hungary and abroad', text: 'Thinking like the client: what brings the most value.' },
  { kind: 'Work', title: 'Software company', where: 'Software developer · Hungary', text: 'Stable, fast and reliable web systems for the long run.', link: SITE.portfolio },
];

const VALUES = [
  { title: 'Custom code, not templates', text: 'I build your site with my own code, not from a template – so almost anything your business needs is possible.', icon: 'M8 6l-6 6 6 6M16 6l6 6-6 6' },
  { title: 'UI design', text: 'A clear, beautiful interface: visitors find what they need at first glance and get to the contact form easily.', icon: 'M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.9 1.5-1.6 0-1-.8-1.4-.8-2.4 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z' },
  { title: 'Security', text: 'Secure, maintained code and hosting: your data and your clients’ data are protected.', icon: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3Z' },
  { title: 'SEO that brings clients', text: 'I know the practices that get your site ranked on Google – because a website is only good if it brings clients and revenue.', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-4.35-4.35' },
  { title: 'Fast and mobile-friendly', text: 'Most visitors arrive on a phone. Your site loads fast and works well on every screen – Google rewards that too.', icon: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z' },
  { title: 'Online marketing', text: 'Your site is the centre of your marketing. I help your Google Business Profile and social media send people there, so you can see what works.', icon: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1ZM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14' },
];

/** /en/about – English pair of /rolam, same structure. */
@Component({
  selector: 'app-en-about',
  imports: [NgOptimizedImage, PageIntro, SocialLinks, ContactSection, RevealDirective, PathFlight],
  template: `
    <app-page-intro eyebrow="About" title="Hi, I'm Bettina" intro="I build websites for small and medium-sized businesses – beautiful, secure and bringing in clients." />

    <section class="bg-soft">
      <div class="mx-auto grid max-w-page items-center gap-12 px-gutter py-section md:grid-cols-[1fr_auto]">
        <div class="flex max-w-[640px] flex-col gap-5">
          <p class="m-0 text-[19px] text-muted">
            I'm a software developer. I studied business IT in Hungary and digital design in the UK. I worked as a web designer and
            developer at a consulting firm in Hungary and abroad, then as a software developer at a software company. I bring
            this experience to your website. You can find my developer work at
            <a [href]="site.portfolio" target="_blank" rel="noopener" class="font-semibold text-primary">bettinahevesi.com</a>.
          </p>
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
            <a href="/en/about#contact" class="self-start rounded-full btn-primary px-6 py-3.5 font-semibold no-underline">Let's talk!</a>
            <app-social-links lang="en" />
          </div>
        </div>
        <div appReveal="rise" class="relative mx-auto w-full max-w-[340px]">
          <img ngSrc="/images/bettina.jpg" width="800" height="1000" priority alt="Bettina, web developer"
               class="relative block h-auto w-full rounded-card border border-line object-cover" />
        </div>
      </div>
    </section>

    <section class="space-dots bg-band text-[#eaf4f5] [--dots-size:560px_420px]">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">My path<span class="text-blush">.</span></h2>
        <app-path-flight />
        <ol class="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
          @for (step of path; track step.title; let i = $index) {
            <li appReveal class="sm:max-lg:even:delay-120 lg:nth-2:delay-200 lg:nth-3:delay-400 lg:nth-4:delay-600 relative flex flex-col gap-2 rounded-card border border-[#1b5361] bg-[#0f3540]/70 p-6">
              <div class="flex items-center justify-between gap-3">
                <span class="grid size-9 place-items-center rounded-full bg-[#3fd0c4] font-display text-sm font-bold text-[#0b2a33]" aria-hidden="true">{{ i + 1 }}</span>
                <span class="rounded-full border border-[#3fd0c4]/50 px-2.5 py-1 text-xs font-semibold text-[#7fd6df]">{{ step.kind }}</span>
              </div>
              <p class="m-0 mt-2 text-sm font-semibold tracking-wide text-blush">{{ step.where }}</p>
              <h3 class="m-0 text-xl">{{ step.title }}</h3>
              <p class="m-0 text-[15px] text-[#c5dadf]">{{ step.text }}</p>
              @if (step.link) {
                <a [href]="step.link" target="_blank" rel="noopener" class="mt-auto pt-2 text-sm font-semibold text-[#3fd0c4]">
                  My developer portfolio ↗<span class="sr-only"> (opens in a new tab)</span>
                </a>
              }
            </li>
          }
        </ol>
      </div>
    </section>

    <section class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
      <div class="flex flex-col gap-3">
        <h2 appReveal class="m-0 text-4xl">What matters to me</h2>
        <p appReveal class="m-0 max-w-[640px] text-muted delay-120">Six things I pay attention to on every site.</p>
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

    <section class="bg-soft">
      <div class="mx-auto flex max-w-page flex-col gap-10 px-gutter py-section">
        <h2 appReveal class="m-0 text-4xl">How do we work together?</h2>
        <div class="grid gap-6 md:grid-cols-2">
          <article appReveal="left" class="flex flex-col gap-3 rounded-card border border-line bg-surface p-8">
            <p class="m-0 text-xs font-bold tracking-[0.14em] text-berry uppercase">If you are not sure yet</p>
            <h3 class="m-0 text-2xl">We figure it out together</h3>
            <p class="m-0 text-muted">
              It is fine if you don't know exactly what you want. I help you work it out: I make suggestions, or we
              brainstorm together until it is clear what would be best for your business.
            </p>
          </article>
          <article appReveal="right" class="flex flex-col gap-3 rounded-card border border-line bg-surface p-8">
            <p class="m-0 text-xs font-bold tracking-[0.14em] text-berry uppercase">If you have a clear idea</p>
            <h3 class="m-0 text-2xl">I make it happen</h3>
            <p class="m-0 text-muted">
              Great! We talk it through and I build it. If I see something that could make the site even better – on Google
              or on phones, for example – I suggest it, but the decision is always yours.
            </p>
          </article>
        </div>
      </div>
    </section>

    <app-contact lang="en" />
  `,
})
export class EnAbout {
  protected readonly site = SITE;
  protected readonly path = PATH;
  protected readonly values = VALUES;
  protected readonly tagGroups = [
    { label: 'What you get', soft: true, tags: ['Custom design', 'SEO', 'Mobile-friendly', 'Fast loading', 'Security', 'Online booking', 'Bilingual site'] },
    { label: 'Professional toolkit', soft: false, tags: ['Angular', 'TypeScript', 'UI/UX design', 'Accessibility'] },
  ];

  constructor() {
    inject(SeoService).set({
      title: 'About – Bettina, web developer – RocketWeb',
      description: 'Business IT (BSc), digital design (MSc, UK), web design and development. I build fast, secure websites that bring in clients.',
      path: '/en/about',
      lang: 'en',
      alternates: { hu: '/rolam', en: '/en/about' },
    });
  }
}
