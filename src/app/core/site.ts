/**
 * Site-wide facts in ONE place. Everything in [BRACKETS] is a placeholder
 * Bettina has to fill in before going live (see docs/TASKS.md → "Élesítés előtt").
 */
export const SITE = {
  /** Final domain – used for canonical URLs, Open Graph, sitemap, JSON-LD. */
  url: 'https://rocketweb.hu',
  name: 'RocketWeb',
  city: 'Budapest',
  /** Owner / sole trader name as registered. */
  owner: '[TELJES NÉV]',
  email: 'info@rocketweb.com',
  /** E.164 format for tel: links, and the human-readable version. */
  phone: '+36000000000',
  phoneDisplay: '+3630 xxx xxxx',
  /** LinkedIn profile URL. WhatsApp uses `phone` (wa.me link), no separate number needed. */
  linkedin: 'https://www.linkedin.com/in/[PROFIL]',
  /** Bettina's developer portfolio. */
  portfolio: 'https://bettinahevesi.com',
  /** Social share images (1200×630) in /public, made by scripts/build-images.mjs. */
  ogImage: { hu: '/og-image.png', en: '/og-image-en.png' },
} as const;
