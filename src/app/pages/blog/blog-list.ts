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
      <!-- One wide card per post (same width as the contact card): cover left, summary right. -->
      <ul class="mx-auto m-0 flex max-w-page list-none flex-col gap-6 px-gutter py-section">
        @for (post of posts; track post.slug) {
          <li>
            <a
              [href]="'/blog/' + post.slug"
              class="grid overflow-hidden rounded-[20px] border border-line bg-surface no-underline transition-transform hover:-translate-y-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
            >
              <span class="block md:h-full [&_svg]:md:h-full"><app-blog-cover [theme]="post.cover" /></span>
              <span class="flex flex-col justify-center gap-4 p-7 sm:p-10">
                <span class="self-start rounded-full bg-soft px-3 py-1 text-xs font-semibold text-primary">{{ post.tag }}</span>
                <span class="font-display text-[clamp(1.5rem,2.2vw,2rem)] leading-tight font-semibold text-text">{{ post.title }}</span>
                <span class="text-muted">{{ post.description }}</span>
                <span class="text-sm text-subtle">
                  <time [attr.datetime]="post.date">{{ formatDate(post.date) }}</time>
                  · {{ post.readingMinutes }} perc olvasás
                </span>
                <span class="font-semibold text-primary">Elolvasom →</span>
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
