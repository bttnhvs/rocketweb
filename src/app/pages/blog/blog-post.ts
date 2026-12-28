import { Component, OnInit, computed, inject, input } from '@angular/core';
import { BlogCover } from './blog-cover';
import { BLOG, Lang, postSeoTitle } from './blog-text';
import { RevealDirective } from '../../shared/reveal.directive';
import { PageIntro } from '../../shared/page-intro';
import { ContactSection } from '../../sections/contact';
import { SeoService, breadcrumbSchema } from '../../core/seo.service';
import { SITE } from '../../core/site';

/**
 * /blog/:slug and /en/blog/:slug – one post. Like the trade pages, every post
 * gets its own route (generated from blog.json / blog.en.json), so each one is
 * prerendered to static HTML. Route data: `{ slug, lang }`.
 */
@Component({
  selector: 'app-blog-post',
  imports: [PageIntro, ContactSection, BlogCover, RevealDirective],
  template: `
    <app-page-intro eyebrow="Blog" [title]="post().title" [intro]="post().intro" narrow>
      <p class="m-0 text-sm text-subtle">
        <time [attr.datetime]="post().date">{{ t().formatDate(post().date) }}</time>
        · {{ t().minutes(post().readingMinutes) }} · Bettina
      </p>
    </app-page-intro>

    <div class="bg-soft">
      <article class="legal mx-auto flex max-w-[780px] flex-col gap-4 px-gutter py-section">
        <div appReveal="rise" class="post-cover overflow-hidden rounded-card border border-line"><app-blog-cover [theme]="post().cover" /></div>
        @for (s of post().sections; track s.heading) {
          <h2>{{ s.heading }}</h2>
          @for (p of s.paragraphs; track $index) {
            <p>{{ p }}</p>
          }
        }
        <p class="mt-6 flex flex-wrap gap-3">
          <a [href]="t().ctaHref" class="rounded-full btn-primary px-6 py-3.5 font-semibold no-underline">{{ t().cta }}</a>
          <a [href]="t().base" class="rounded-full btn-outline px-6 py-[13px] font-semibold no-underline">{{ t().back }}</a>
        </p>
      </article>

      <!-- Links between the posts: the reader stays, and Google finds every post from several places. -->
      <nav aria-labelledby="more-posts" class="mx-auto flex max-w-[780px] flex-col gap-4 px-gutter pb-16">
        <h2 id="more-posts" class="m-0 text-2xl">{{ t().more }}</h2>
        <ul class="m-0 flex list-none flex-col gap-3 p-0">
          @for (other of others(); track other.slug) {
            <li>
              <a [href]="t().base + '/' + other.slug" class="flex items-center justify-between gap-4 rounded-card border border-line bg-surface px-5 py-4 font-semibold text-text no-underline hover:text-primary">
                {{ other.title }} <span aria-hidden="true" class="text-primary">→</span>
              </a>
            </li>
          }
        </ul>
      </nav>
    </div>

    <app-contact [lang]="lang() === 'en' ? 'en' : 'hu'" />
  `,
})
export class BlogPostPage implements OnInit {
  /** From the route's `data: { slug, lang }`. */
  readonly slug = input.required<string>();
  readonly lang = input<Lang>('hu');
  /** Route input binding sets a missing data key to undefined (not to the default), so anything but 'en' is Hungarian. */
  protected readonly t = computed(() => BLOG[this.lang() === 'en' ? 'en' : 'hu']);
  protected readonly post = computed(() => {
    const posts = this.t().posts;
    return posts.find((p) => p.slug === this.slug()) ?? posts[0];
  });
  /** The next three posts in the list, starting over at its end, so every post gets the same number of links. */
  protected readonly others = computed(() => {
    const posts = this.t().posts;
    const index = posts.indexOf(this.post());
    return [1, 2, 3].map((step) => posts[(index + step) % posts.length]);
  });
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    const post = this.post();
    const lang = this.lang() === 'en' ? 'en' : 'hu';
    const path = this.t().base + '/' + post.slug;
    this.seo.set({
      title: postSeoTitle(post),
      description: post.description,
      path,
      published: post.date,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          image: SITE.url + SITE.ogImage[lang],
          inLanguage: lang,
          mainEntityOfPage: SITE.url + path,
          author: { '@type': 'Person', name: 'Bettina', url: SITE.url + (lang === 'en' ? '/en/about' : '/rolam') },
          publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
        },
        breadcrumbSchema([
          { name: 'RocketWeb', path: lang === 'en' ? '/en' : '/' },
          { name: 'Blog', path: this.t().base },
          { name: post.title, path },
        ]),
      ],
    });
  }
}
