import { TestBed } from '@angular/core/testing';
import { SeoService, breadcrumbSchema, professionalServiceSchema, serviceSchema } from './seo.service';
import { postSeoTitle } from '../pages/blog/blog-text';
import blog from '../data/blog.json';
import blogEn from '../data/blog.en.json';
import { BlogPost } from '../models/content';

const page = { title: 'Teszt', description: 'Leírás', path: '/arak' };

describe('SeoService', () => {
  it('writes canonical and hreflang links', () => {
    TestBed.inject(SeoService).set(page);
    expect(document.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe('https://rocketweb.hu/arak');
    expect(document.querySelectorAll('link[hreflang]').length).toBe(3);
  });

  it('noindex pages get a robots tag and no canonical', () => {
    const seo = TestBed.inject(SeoService);
    seo.set(page);
    seo.set({ ...page, path: '/404', noindex: true });
    expect(document.querySelector('meta[name=robots]')?.getAttribute('content')).toBe('noindex');
    expect(document.querySelector('link[rel=canonical]')).toBeNull();

    seo.set(page); // and the tag does not stay for the next page
    expect(document.querySelector('meta[name=robots]')).toBeNull();
  });
});

describe('structured data', () => {
  it('never contains a placeholder', () => {
    const all = JSON.stringify([
      professionalServiceSchema('hu'),
      professionalServiceSchema('en'),
      serviceSchema({ name: 'a', description: 'b', path: '/c', monthly: 1, lang: 'hu' }),
      breadcrumbSchema([{ name: 'a', path: '/' }]),
    ]);
    expect(all).not.toMatch(/\[[A-ZÁÉÍÓÖŐÚÜŰ]{3}|xxx|\+36000000000/);
  });
});

describe('blog titles in the search results', () => {
  it('fit in 60 characters', () => {
    for (const post of [...blog, ...blogEn] as BlogPost[]) expect(postSeoTitle(post).length).toBeLessThanOrEqual(60);
  });
});
