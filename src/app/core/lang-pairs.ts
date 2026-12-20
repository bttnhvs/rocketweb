import audienceEn from '../data/audience.en.json';
import blogEn from '../data/blog.en.json';

/**
 * Every Hungarian page and its English pair: [hu path, en path].
 * The single source for the header language switch and the hreflang links
 * (SeoService). scripts/generate-sitemap.mjs builds the same list for the sitemap.
 * A new trade or post in the *.en.json files automatically gets its pair here.
 */
export const LANG_PAIRS: readonly [string, string][] = [
  ['/', '/en'],
  ['/arak', '/en/pricing'],
  ['/munkaim', '/en/work'],
  ['/rolam', '/en/about'],
  ['/kapcsolat', '/en/contact'],
  ['/blog', '/en/blog'],
  ['/impresszum', '/en/imprint'],
  ['/adatkezeles', '/en/privacy'],
  ...blogEn.map((p): [string, string] => ['/blog/' + p.huSlug, '/en/blog/' + p.slug]),
  ...audienceEn.map((a): [string, string] => ['/' + a.huSlug, '/en/' + a.slug]),
];

/** hreflang alternates of a page (either language's path), or undefined when it has no pair. */
export function alternatesFor(path: string): { hu: string; en: string } | undefined {
  const pair = LANG_PAIRS.find(([hu, en]) => hu === path || en === path);
  return pair ? { hu: pair[0], en: pair[1] } : undefined;
}
