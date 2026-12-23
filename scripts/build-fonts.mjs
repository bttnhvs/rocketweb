/**
 * Makes the small web fonts in public/fonts (`node scripts/build-fonts.mjs`). Run it again only
 * when a font, a weight or the character set changes; the result is committed.
 *
 * Why self-hosted: visitors' IP addresses don't go to Google (GDPR), and there is no extra
 * connection to fonts.googleapis.com + fonts.gstatic.com before the first text shows.
 * Why subset: the ready-made "latin-ext" file is 85 kB, but Hungarian needs four letters of it.
 * Fonts: Inter and Space Grotesk, SIL Open Font License (public/fonts/OFL-*.txt).
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i)).join('');
const LATIN = range(0x20, 0x7e) + range(0xa0, 0xff) + '–—‘’“”„…•€™←↑→↓↗−';
const HUNGARIAN = 'ŐőŰű';

const FONTS = [
  { pkg: 'inter', weights: { min: 400, max: 700 } },
  { pkg: 'space-grotesk', weights: { min: 500, max: 700 } },
];

mkdirSync('public/fonts', { recursive: true });
for (const { pkg, weights } of FONTS) {
  const dir = `node_modules/@fontsource-variable/${pkg}`;
  for (const [name, source, text] of [
    ['latin', 'latin', LATIN],
    ['hu', 'latin-ext', HUNGARIAN],
  ]) {
    const font = await subsetFont(readFileSync(`${dir}/files/${pkg}-${source}-wght-normal.woff2`), text, {
      targetFormat: 'woff2',
      variationAxes: { wght: weights },
    });
    writeFileSync(`public/fonts/${pkg}-${name}.woff2`, font);
    console.log(`${pkg}-${name}.woff2  ${(font.length / 1024).toFixed(1)} kB`);
  }
  copyFileSync(`${dir}/LICENSE`, `public/fonts/OFL-${pkg}.txt`);
}
