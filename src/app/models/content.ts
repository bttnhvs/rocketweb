/** Content types for the JSON files in src/app/data. */

export interface Audience {
  title: string;
  /** Only in audience.en.json: the slug of the Hungarian pair page. */
  huSlug?: string;
  text: string;
  /** Link text, e.g. "Weboldal fodrásznak" – later this becomes a sub-page. */
  link: string;
  slug: string;
  /** Sub-page (/{slug}) content. */
  h1: string;
  metaDescription: string;
  intro: string;
  benefits: string[];
  /** The package recommended on the sub-page. */
  packageId: Package['id'];
}

/** Only real, approved client quotes – never invented. */
export interface Testimonial {
  quote: string;
  name: string;
  business: string;
}

export interface Package {
  id: 'start' | 'uzleti' | 'pro';
  name: string;
  description: string;
  /** Prices in HUF. */
  monthly: number;
  oneTime: number;
  delivery: string;
  featured: boolean;
  /** Items ending with * are only included in the monthly plan. */
  features: string[];
}

export interface Addon {
  name: string;
  price: string;
}

export interface Work {
  name: string;
  tag: string;
  text: string;
  /** Short feature chips shown under the text (e.g. "Galéria"). */
  features?: string[];
  /** Optional: live site URL and screenshot in /public/works. */
  url?: string;
  image?: string;
  /** Optional: phone screenshot, top 390×800 CSS px saved at 2× (780×1600). */
  mobileImage?: string;
}

/** /munkaim/{slug}: how a reference was made. Only checkable facts, no invented results. */
export interface CaseStudy {
  slug: string;
  /** Only in case-studies.en.json: the slug of the Hungarian pair page. */
  huSlug?: string;
  /** Index in works.json: screenshots and live link come from there. */
  work: number;
  title: string;
  /** <title> without the brand, at most 48 characters. */
  seoTitle: string;
  description: string;
  intro: string;
  facts: { label: string; value: string }[];
  task: string[];
  solution: { title: string; text: string }[];
  design: string;
  tech: string[];
}

export interface Step {
  title: string;
  text: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type BillingMode = 'monthly' | 'oneTime';

/** One row of the package comparison table: a value per package (Start, Üzleti, Pro). */
export interface ComparisonRow {
  label: string;
  /** true = included, false = not included, string = shown as text (e.g. "1 óra"). */
  values: (string | boolean)[];
}

export interface ComparisonGroup {
  title: string;
  rows: ComparisonRow[];
}

/** A blog post (src/app/data/blog.json). Plain structured text, no HTML. */
export interface BlogPost {
  /** Only in blog.en.json: the slug of the Hungarian original. */
  huSlug?: string;
  slug: string;
  title: string;
  /** Shorter title for the search results, when `title` is over 60 characters. */
  seoTitle?: string;
  /** Meta description and the card text on /blog. */
  description: string;
  /** ISO date, e.g. "2026-12-20". */
  date: string;
  readingMinutes: number;
  tag: string;
  /** Illustrated cover theme (pages/blog/blog-cover.ts). */
  cover: 'prices' | 'builder' | 'map' | 'content' | 'relaunch' | 'domain';
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
}
