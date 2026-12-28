import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { Provider } from '@angular/core';

/**
 * Screenshots in public/works are saved in several widths: `{name}-{width}.webp`.
 * The JSON holds only the base path ("/works/hajmuvek"); NgOptimizedImage calls this for every
 * width in `ngSrcset`, and the browser downloads the one that fits the screen.
 */
export const DESKTOP_SRCSET = '480w, 800w, 1280w';
export const PHONE_SRCSET = '160w, 320w, 480w';

export function workImageUrl({ src, width }: Pick<ImageLoaderConfig, 'src' | 'width'>): string {
  const largest = src.endsWith('-mobile') ? 480 : 1280;
  return `${src}-${width ?? largest}.webp`;
}

/** For the `providers` of a component that shows work screenshots (other images keep the default loader). */
export const provideWorkImages = (): Provider => ({ provide: IMAGE_LOADER, useValue: workImageUrl });

/** "az Endrődy Hajművek", "a Pénzügyi tanácsadás": the Hungarian article depends on the first sound. */
export const withArticle = (name: string): string => (/^[aáeéiíoóöőuúüű]/i.test(name) ? 'Az ' : 'A ') + name;
