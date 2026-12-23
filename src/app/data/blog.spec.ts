import { describe, expect, it } from 'vitest';
import blog from './blog.json';
import blogEn from './blog.en.json';

describe('blog covers', () => {
  it.each([
    ['hu', blog],
    ['en', blogEn],
  ])('no two %s posts share a cover', (_lang, posts) => {
    const covers = posts.map((p) => p.cover);
    expect(new Set(covers).size).toBe(covers.length);
  });
});
