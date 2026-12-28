import { DOCUMENT, Injectable, inject } from '@angular/core';
import { alternatesFor } from './lang-pairs';
import { Meta, Title } from '@angular/platform-browser';
import { SITE } from './site';

export interface SeoConfig {
  /** Full <title>. Keep it under ~60 characters. */
  title: string;
  /** Meta description, ~150 characters. */
  description: string;
  /** Path of this page, e.g. "/arak" or "/" – used for canonical and og:url. */
  path: string;
  /** Page language, also written to <html lang>. Default: en for /en… paths, otherwise hu. */
  lang?: 'hu' | 'en';
  /** Language versions for hreflang. Default: the pair from LANG_PAIRS (core/lang-pairs.ts). */
  alternates?: Partial<Record<'hu' | 'en', string>>;
  /** schema.org objects, each rendered as its own JSON-LD <script>. */
  jsonLd?: object[];
  /** Blog posts: og:type "article" with this date (ISO). Everything else is "website". */
  published?: string;
  /** For pages that must not be in the search results (404): robots noindex, no canonical. */
  noindex?: boolean;
}

const OG_IMAGE_ALT = {
  hu: 'RocketWeb – Weboldal, ami ügyfelet hoz.',
  en: 'RocketWeb – Websites that bring in clients.',
};

/**
 * Per-page SEO: title, description, canonical, Open Graph, hreflang, JSON-LD.
 * Pages call `seo.set({...})` in their constructor. Because the site is
 * prerendered, all of this ends up in the static HTML that Google reads.
 * Every call first removes what the previous page added (SPA navigation).
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  set(config: SeoConfig): void {
    // Defaults: /en… pages are English; hreflang pairs come from LANG_PAIRS.
    const lang = config.lang ?? (config.path === '/en' || config.path.startsWith('/en/') ? 'en' : 'hu');
    const url = SITE.url + config.path;

    this.document.documentElement.lang = lang;
    this.title.setTitle(config.title);
    this.meta.updateTag({ name: 'description', content: config.description });

    this.meta.updateTag({ property: 'og:type', content: config.published ? 'article' : 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE.name });
    this.meta.updateTag({ property: 'og:title', content: config.title });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: SITE.url + SITE.ogImage[lang] });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({ property: 'og:image:alt', content: OG_IMAGE_ALT[lang] });
    this.meta.updateTag({ property: 'og:locale', content: lang === 'hu' ? 'hu_HU' : 'en_GB' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });

    this.removeManaged();
    if (config.noindex) {
      this.addToHead('meta', { name: 'robots', content: 'noindex' });
      return;
    }
    if (config.published) {
      this.addToHead('meta', { property: 'article:published_time', content: config.published });
    }
    this.addLink({ rel: 'canonical', href: url });
    const alternates = config.alternates ?? alternatesFor(config.path) ?? {};
    for (const [hreflang, path] of Object.entries(alternates)) {
      this.addLink({ rel: 'alternate', hreflang, href: SITE.url + path });
    }
    if (alternates.hu) {
      this.addLink({ rel: 'alternate', hreflang: 'x-default', href: SITE.url + alternates.hu });
    }
    for (const data of config.jsonLd ?? []) {
      const script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo', '');
      script.textContent = JSON.stringify(data);
      this.document.head.appendChild(script);
    }
  }

  private addLink(attrs: Record<string, string>): void {
    this.addToHead('link', attrs);
  }

  private addToHead(tag: 'link' | 'meta', attrs: Record<string, string>): void {
    const el = this.document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    el.setAttribute('data-seo', '');
    this.document.head.appendChild(el);
  }

  private removeManaged(): void {
    this.document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
  }
}

/** Data that is still a placeholder in site.ts ("[TELJES NÉV]", "+3630 xxx xxxx") must not reach Google. */
const isFilled = (value: string) => !/\[|xxx/i.test(value);

/** schema.org ProfessionalService: the business itself (home pages). */
export function professionalServiceSchema(lang: 'hu' | 'en' = 'hu'): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': BUSINESS_ID,
    name: SITE.name,
    url: SITE.url,
    logo: SITE.url + '/apple-touch-icon.png',
    image: SITE.url + SITE.ogImage[lang],
    email: SITE.email,
    ...(isFilled(SITE.phoneDisplay) && { telephone: SITE.phone }),
    ...(isFilled(SITE.linkedin) && { sameAs: [SITE.linkedin] }),
    founder: { '@type': 'Person', name: isFilled(SITE.owner) ? SITE.owner : 'Bettina' },
    areaServed: { '@type': 'Country', name: 'Hungary' },
    address: { '@type': 'PostalAddress', addressLocality: SITE.city, addressCountry: 'HU' },
    priceRange: '6 900 Ft – 139 000 Ft',
    knowsLanguage: ['hu', 'en'],
    description:
      lang === 'hu'
        ? 'Weboldal készítés kis- és középvállalkozásoknak: gyors, mobilbarát, SEO-ra optimalizált oldalak fix áron.'
        : 'Websites for small businesses: fast, mobile-friendly and search-engine-friendly, at a fixed price.',
  };
}

/** The same @id on every page tells Google that they all talk about one business. */
const BUSINESS_ID = SITE.url + '/#business';

/** schema.org Service: a website for one trade (trade pages), offered by the business. */
export function serviceSchema(service: { name: string; description: string; path: string; monthly: number; lang: 'hu' | 'en' }): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    url: SITE.url + service.path,
    serviceType: service.lang === 'hu' ? 'Weboldal készítés' : 'Web design',
    areaServed: { '@type': 'Country', name: 'Hungary' },
    provider: { '@type': 'ProfessionalService', '@id': BUSINESS_ID, name: SITE.name, url: SITE.url },
    offers: {
      '@type': 'Offer',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: service.monthly,
        priceCurrency: 'HUF',
        unitCode: 'MON',
      },
    },
  };
}

/** schema.org BreadcrumbList: Google can show "RocketWeb › Blog › …" instead of the bare address. */
export function breadcrumbSchema(items: { name: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: SITE.url + item.path,
    })),
  };
}

/** schema.org FAQPage built from question/answer pairs. */
export function faqPageSchema(items: { question: string; answer: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
}
