import { BlogCover } from './blog-cover';
import { Component, OnInit, computed, inject, input } from '@angular/core';
import { formatHuDate } from '../../shared/format';
import { PageIntro } from '../../shared/page-intro';
import { ContactSection } from '../../sections/contact';
import { SeoService } from '../../core/seo.service';
import { SITE } from '../../core/site';
import blog from '../../data/blog.json';
import { BlogPost } from '../../models/content';

const POSTS = blog as BlogPost[];

/**
 * /blog/:slug – one post. Like the trade pages, every post gets its own route
 * (generated from blog.json) so each one is prerendered to static HTML.
 */
@Component({
  selector: 'app-blog-post',
  imports: [PageIntro, ContactSection, BlogCover],
  template: `
    <app-page-intro eyebrow="Blog" [title]="post().title" [intro]="post().intro" narrow>
      <p class="m-0 text-sm text-subtle">
        <time [attr.datetime]="post().date">{{ formatDate(post().date) }}</time>
        · {{ post().readingMinutes }} perc olvasás · Bettina
      </p>
    </app-page-intro>

    <div class="bg-soft">
      <article class="legal mx-auto flex max-w-[780px] flex-col gap-4 px-gutter py-section">
        <div class="overflow-hidden rounded-card border border-line"><app-blog-cover [theme]="post().cover" /></div>
        @for (s of post().sections; track s.heading) {
          <h2>{{ s.heading }}</h2>
          @for (p of s.paragraphs; track $index) {
            <p>{{ p }}</p>
          }
        }
        <p class="mt-6 flex flex-wrap gap-3">
          <a href="#kapcsolat" class="rounded-full btn-primary px-6 py-3.5 font-semibold no-underline">Kérj ajánlatot</a>
          <a href="/blog" class="rounded-full btn-outline px-6 py-[13px] font-semibold no-underline">← Vissza a bloghoz</a>
        </p>
      </article>
    </div>

    <app-contact />
  `,
})
export class BlogPostPage implements OnInit {
  protected readonly formatDate = formatHuDate;
  /** From the route's `data: { slug }`. */
  readonly slug = input.required<string>();
  protected readonly post = computed(() => POSTS.find((p) => p.slug === this.slug()) ?? POSTS[0]);
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    const post = this.post();
    const path = '/blog/' + post.slug;
    this.seo.set({
      title: `${post.title} – RocketWeb blog`,
      description: post.description,
      path,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          inLanguage: 'hu',
          mainEntityOfPage: SITE.url + path,
          author: { '@type': 'Person', name: 'Bettina' },
          publisher: { '@type': 'Organization', name: SITE.name },
        },
      ],
    });
  }
}
