/**
 * Renders the share images and the home-screen icon (`node scripts/build-images.mjs`) from the
 * HTML files in scripts/images. Run it again only when one of them changes; the PNGs are committed.
 *
 * Why PNG: Facebook, LinkedIn and iOS don't accept SVG. Why Chrome: it draws the page with our own
 * fonts and is already on the machine, so no image library is needed. Another path: CHROME=… node …
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const IMAGES = [
  { page: 'og-image.html', out: 'og-image.png', width: 1200, height: 630 },
  { page: 'og-image.html#en', out: 'og-image-en.png', width: 1200, height: 630 },
  { page: 'touch-icon.html', out: 'apple-touch-icon.png', width: 180, height: 180 },
];

for (const { page, out, width, height } of IMAGES) {
  const [file, hash] = page.split('#');
  const url = pathToFileURL(resolve('scripts/images', file)).href + (hash ? '#' + hash : '');
  const target = resolve('public', out);
  const profile = mkdtempSync(join(tmpdir(), 'rw-images-')); // never the user's own Chrome profile
  execFileSync(
    chrome,
    ['--headless', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`, '--virtual-time-budget=3000', `--screenshot=${target}`, url],
    { stdio: 'ignore' },
  );
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });

  // PNG header: width and height are at bytes 16 and 20.
  const png = readFileSync(target);
  const size = `${png.readUInt32BE(16)}×${png.readUInt32BE(20)}`;
  if (size !== `${width}×${height}`) throw new Error(`${out}: ${size} instead of ${width}×${height}`);
  console.log(`${out}: ${size}, ${Math.round(png.length / 1024)} kB`);
}
