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
  phoneDisplay: '[TELEFONSZÁM]',
  /** LinkedIn profile URL. WhatsApp uses `phone` (wa.me link), no separate number needed. */
  linkedin: 'https://www.linkedin.com/in/[PROFIL]',
  /** Bettina's developer portfolio. */
  portfolio: 'https://bettinahevesi.com',
  /**
   * Full booking page URL – a Google Calendar appointment schedule
   * (https://calendar.google.com/calendar/appointments/schedules/…) or Cal.com
   * (https://cal.com/…). Shown embedded on /kapcsolat after third-party consent.
   * Empty = the booking box says "coming soon" and points to the form.
   */
  bookingUrl:
    'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0g0iAzV3foC27vB8Z-T4T1FxJqnqQNL67sVNTUtAOVk7WwbbF_iWeobqEYpaaQeqipzVcWrDv2?gv=true',
  /** Default social share image (1200×630) in /public. */
  ogImage: '/og-image.png',
} as const;
