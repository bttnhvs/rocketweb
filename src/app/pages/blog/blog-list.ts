import { BlogCover } from './blog-cover';
import { Component, inject } from '@angular/core';
import { formatHuDate } from '../../shared/format';
import { PageIntro } from '../../shared/page-intro';
import { ContactSection } from '../../sections/contact';
import { SeoService } from '../../core/seo.service';
import blog from '../../data/blog.json';
import { BlogPost } from '../../models/content';

/** /blog – list of posts, newest first. Posts live in blog.json. */
@Component({
  selector: 'app-blog-list',
  imports: [PageIntro, ContactSection, BlogCover],
  template: `
    <app-page-intro
      eyebrow="Blog"
      title="Tippek a weboldaladhoz"
      intro="Érthetően a weboldalakról, a Google-ről és arról, mi hoz ügyfelet."
    />

    <section class="bg-soft">
      <ul class="mx-auto m-0 grid max-w-page list-none gap-6 px-gutter py-section sm:grid-cols-2 lg:grid-cols-3">
        @for (post of posts; track post.slug) {
          <li>
            <a
              [href]="'/blog/' + post.slug"
              class="flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface no-underline transition-transform hover:-translate-y-1"
            >
              <app-blog-cover [theme]="post.cover" />
              <span class="flex grow flex-col gap-3 p-7">
              <span class="self-start rounded-full bg-soft px-3 py-1 text-xs font-semibold text-primary">{{ post.tag }}</span>
              <span class="font-display text-xl font-semibold text-text">{{ post.title }}</span>
              <span class="text-[15px] text-muted">{{ post.description }}</span>
              <span class="mt-auto pt-2 text-sm text-subtle">
                <time [attr.datetime]="post.date">{{ formatDate(post.date) }}</time>
                · {{ post.readingMinutes }} perc olvasás
              </span>
              </span>
            </a>
          </li>
        }
      </ul>
    </section>

    <app-contact />
  `,
})
export class BlogList {
  protected readonly formatDate = formatHuDate;
  protected readonly posts = [...(blog as BlogPost[])].sort((a, b) => b.date.localeCompare(a.date));

  constructor() {
    inject(SeoService).set({
      title: 'Blog – tippek a weboldaladhoz – RocketWeb',
      description: 'Cikkek weboldal készítésről, árakról, SEO-ról és arról, hogyan hoz ügyfelet egy kisvállalkozás weboldala.',
      path: '/blog',
    });
  }
}
