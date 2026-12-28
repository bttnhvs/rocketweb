import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import works from '../data/works.json';
import worksEn from '../data/works.en.json';
import { DESKTOP_SRCSET, PHONE_SRCSET, withArticle, workImageUrl } from './work-image';

const widths = (srcset: string) => srcset.split(', ').map((w) => parseInt(w, 10));

describe('work screenshots', () => {
  it('uses the largest file when no width is given', () => {
    expect(workImageUrl({ src: '/works/a' })).toBe('/works/a-1280.webp');
    expect(workImageUrl({ src: '/works/a-mobile' })).toBe('/works/a-mobile-480.webp');
  });

  it('picks the Hungarian article', () => {
    expect(withArticle('Endrődy Hajművek')).toBe('Az Endrődy Hajművek');
    expect(withArticle('Pénzügyi tanácsadás')).toBe('A Pénzügyi tanácsadás');
  });

  it('has a file for every width in the srcset', () => {
    for (const work of [...works, ...worksEn]) {
      const urls = [
        ...widths(DESKTOP_SRCSET).map((width) => workImageUrl({ src: work.image, width })),
        ...widths(PHONE_SRCSET).map((width) => workImageUrl({ src: work.mobileImage, width })),
      ];
      for (const url of urls) expect(existsSync('public' + url), url).toBe(true);
    }
  });
});
