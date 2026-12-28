// Generates public/sitemap.xml and src/app/data/slugs.json before every build (npm "prebuild" hook).
// slugs.json keeps only the slugs of the trade pages and blog posts: the routes and the
// language pairs need just these, and importing the full JSON files would put every
// post's text into main.js (slower first load). A unit test checks it is up to date.
// Trade pages and blog posts come from the *.en.json files (their huSlug is the
// Hungarian pair), so a new entry automatically lands in the sitemap.
// Keep the pair list in sync with src/app/core/lang-pairs.ts and SITE_URL with src/app/core/site.ts.
import { readFile, writeFile } from 'node:fs/promises';

const SITE_URL = 'https://rocketweb.hu';
const root = new URL('../', import.meta.url);

const audienceEn = JSON.parse(await readFile(new URL('src/app/data/audience.en.json', root), 'utf8'));
const blogEn = JSON.parse(await readFile(new URL('src/app/data/blog.en.json', root), 'utf8'));
const audienceHu = JSON.parse(await readFile(new URL('src/app/data/audience.json', root), 'utf8'));
const blogHu = JSON.parse(await readFile(new URL('src/app/data/blog.json', root), 'utf8'));
const casesHu = JSON.parse(await readFile(new URL('src/app/data/case-studies.json', root), 'utf8'));
const casesEn = JSON.parse(await readFile(new URL('src/app/data/case-studies.en.json', root), 'utf8'));

const slugs = {
  audience: audienceHu.map((a) => a.slug),
  blog: blogHu.map((p) => p.slug),
  audienceEn: audienceEn.map((a) => ({ slug: a.slug, huSlug: a.huSlug })),
  blogEn: blogEn.map((p) => ({ slug: p.slug, huSlug: p.huSlug })),
  caseStudies: casesHu.map((c) => c.slug),
  caseStudiesEn: casesEn.map((c) => ({ slug: c.slug, huSlug: c.huSlug })),
};
await writeFile(new URL('src/app/data/slugs.json', root), JSON.stringify(slugs, null, 2) + '\n');

/**
 * [Hungarian path, English path, priority of the Hungarian page, last change]
 * Only posts have a date: Google ignores <lastmod> on a site where every page "changed today".
 */
const pairs = [
  ['/', '/en', '1.0'],
  ['/arak', '/en/pricing', '0.9'],
  ['/munkaim', '/en/work', '0.8'],
  ['/rolam', '/en/about', '0.7'],
  ['/kapcsolat', '/en/contact', '0.8'],
  ['/blog', '/en/blog', '0.7'],
  ...casesEn.map((c) => [`/munkaim/${c.huSlug}`, `/en/work/${c.slug}`, '0.7']),
  ...blogEn.map((p) => [`/blog/${p.huSlug}`, `/en/blog/${p.slug}`, '0.6', p.date]),
  ...audienceEn.map((a) => [`/${a.huSlug}`, `/en/${a.slug}`, '0.8']),
  ['/adatkezeles', '/en/privacy', '0.2'],
  ['/impresszum', '/en/imprint', '0.2'],
];

// Both language versions get their own <url>, each listing both alternates.
// English pages get a slightly lower priority: the main audience is Hungarian.
const pages = pairs.flatMap(([hu, en, priority, date]) => {
  const alternates = { hu, en, 'x-default': hu };
  return [
    { path: hu, priority, date, alternates },
    { path: en, priority: Math.max(0.1, Number(priority) - 0.2).toFixed(1), date, alternates },
  ];
});

const urls = pages
  .map(({ path, priority, date, alternates }) => {
    const links = Object.entries(alternates)
      .map(([lang, href]) => `\n    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}${href}" />`)
      .join('');
    return `  <url>\n    <loc>${SITE_URL}${path}</loc>${date ? `\n    <lastmod>${date}</lastmod>` : ''}\n    <priority>${priority}</priority>${links}\n  </url>`;
  })
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;

await writeFile(new URL('public/sitemap.xml', root), xml);
console.log(`sitemap.xml: ${pages.length} URLs`);
