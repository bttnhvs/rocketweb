import { formatEnDate, formatHuDate } from '../../shared/format';
import blog from '../../data/blog.json';
import blogEn from '../../data/blog.en.json';
import { BlogPost } from '../../models/content';

export type Lang = 'hu' | 'en';

/** <title> of a post: Google cuts it at about 60 characters, so the brand is only added when it fits. */
export function postSeoTitle(post: BlogPost): string {
  const title = post.seoTitle ?? post.title;
  const withBrand = title + ' – RocketWeb';
  return withBrand.length <= 60 ? withBrand : title;
}

/** Posts and UI texts of the blog pages per language (route data `lang`). */
export const BLOG = {
  hu: {
    posts: blog as BlogPost[],
    base: '/blog',
    formatDate: formatHuDate,
    eyebrow: 'Blog',
    title: 'Tippek a weboldaladhoz',
    intro: 'Érthetően a weboldalakról, a Google-ről és arról, mi hoz ügyfelet.',
    seoTitle: 'Blog – tippek a weboldaladhoz – RocketWeb',
    seoDescription: 'Cikkek weboldal készítésről, árakról, SEO-ról és arról, hogyan hoz ügyfelet egy kisvállalkozás weboldala.',
    minutes: (n: number) => `${n} perc olvasás`,
    read: 'Elolvasom →',
    cta: 'Kérj ajánlatot',
    ctaHref: '#kapcsolat',
    back: '← Vissza a bloghoz',
    more: 'További cikkek',
  },
  en: {
    posts: blogEn as BlogPost[],
    base: '/en/blog',
    formatDate: formatEnDate,
    eyebrow: 'Blog',
    title: 'Tips for your website',
    intro: 'Plain-language articles about websites, Google and what brings in clients.',
    seoTitle: 'Blog – tips for your website – RocketWeb',
    seoDescription: 'Articles about building a website, prices, SEO and how a small business website brings in clients.',
    minutes: (n: number) => `${n} min read`,
    read: 'Read more →',
    cta: 'Ask for a quote',
    ctaHref: '#contact',
    back: '← Back to the blog',
    more: 'More articles',
  },
} satisfies Record<Lang, unknown>;
