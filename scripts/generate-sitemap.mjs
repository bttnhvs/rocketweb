// Generates public/sitemap.xml before every build (npm "prebuild" hook).
// The trade pages come from src/app/data/audience.json, so a new trade there
// automatically lands in the sitemap. Keep SITE_URL in sync with src/app/core/site.ts.
import { readFile, writeFile } from 'node:fs/promises';

const SITE_URL = 'https://rocketweb.hu';
const root = new URL('../', import.meta.url);

const audience = JSON.parse(await readFile(new URL('src/app/data/audience.json', root), 'utf8'));
const blog = JSON.parse(await readFile(new URL('src/app/data/blog.json', root), 'utf8'));
const today = new Date().toISOString().slice(0, 10);

const pages = [
  { path: '/', priority: '1.0', alternates: { hu: '/', en: '/en' } },
  { path: '/arak', priority: '0.9', alternates: { hu: '/arak', en: '/en/pricing' } },
  { path: '/munkaim', priority: '0.8', alternates: { hu: '/munkaim', en: '/en/work' } },
  { path: '/rolam', priority: '0.7', alternates: { hu: '/rolam', en: '/en/about' } },
  { path: '/kapcsolat', priority: '0.8' },
  { path: '/blog', priority: '0.7' },
  ...blog.map((p) => ({ path: `/blog/${p.slug}`, priority: '0.6' })),
  ...audience.map((a) => ({ path: `/${a.slug}`, priority: '0.8' })),
  { path: '/en', priority: '0.6', alternates: { hu: '/', en: '/en' } },
  { path: '/en/pricing', priority: '0.5', alternates: { hu: '/arak', en: '/en/pricing' } },
  { path: '/en/work', priority: '0.5', alternates: { hu: '/munkaim', en: '/en/work' } },
  { path: '/en/about', priority: '0.5', alternates: { hu: '/rolam', en: '/en/about' } },
  { path: '/adatkezeles', priority: '0.2' },
  { path: '/impresszum', priority: '0.2' },
];

const urls = pages
  .map(({ path, priority, alternates }) => {
    const links = Object.entries(alternates ?? {})
      .map(([lang, href]) => `\n    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}${href}" />`)
      .join('');
    return `  <url>\n    <loc>${SITE_URL}${path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>${links}\n  </url>`;
  })
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;

await writeFile(new URL('public/sitemap.xml', root), xml);
console.log(`sitemap.xml: ${pages.length} URLs`);
