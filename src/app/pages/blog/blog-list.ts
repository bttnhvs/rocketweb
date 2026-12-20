import { Component, OnInit, computed, inject, input } from '@angular/core';
import { BlogCover } from './blog-cover';
import { BLOG, Lang } from './blog-text';
import { PageIntro } from '../../shared/page-intro';
import { ContactSection } from '../../sections/contact';
import { EnContact } from '../en/en-contact';
import { SeoService } from '../../core/seo.service';

/**
 * /blog and /en/blog – list of posts, newest first (blog.json / blog.en.json).
 * The language comes from the route's `data: { lang }`.
 */
@Component({
  selector: 'app-blog-list',
  imports: [PageIntro, ContactSection, EnContact, BlogCover],
  template: `
    <app-page-intro [eyebrow]="t().eyebrow" [title]="t().title" [intro]="t().intro" />

    <section class="bg-soft">
      <!-- One wide card per post (same width as the contact card): cover left, summary right. -->
      <ul class="mx-auto m-0 flex max-w-page list-none flex-col gap-6 px-gutter py-section">
        @for (post of posts(); track post.slug) {
          <li>
            <a
              [href]="t().base + '/' + post.slug"
              class="grid overflow-hidden rounded-[20px] border border-line bg-surface no-underline transition-transform hover:-translate-y-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
            >
              <span class="block md:h-full [&_svg]:md:h-full"><app-blog-cover [theme]="post.cover" /></span>
              <span class="flex flex-col justify-center gap-4 p-7 sm:p-10">
                <span class="self-start rounded-full bg-soft px-3 py-1 text-xs font-semibold text-primary">{{ post.tag }}</span>
                <span class="font-display text-[clamp(1.5rem,2.2vw,2rem)] leading-tight font-semibold text-text">{{ post.title }}</span>
                <span class="text-muted">{{ post.description }}</span>
                <span class="text-sm text-subtle">
                  <time [attr.datetime]="post.date">{{ t().formatDate(post.date) }}</time>
                  · {{ t().minutes(post.readingMinutes) }}
                </span>
                <span class="font-semibold text-primary">{{ t().read }}</span>
              </span>
            </a>
          </li>
        }
      </ul>
    </section>

    @if (lang() === 'en') {
      <app-en-contact />
    } @else {
      <app-contact />
    }
  `,
})
export class BlogList implements OnInit {
  /** From the route's `data: { lang }`. */
  readonly lang = input<Lang>('hu');
  /** Route input binding sets a missing data key to undefined (not to the default), so anything but 'en' is Hungarian. */
  protected readonly t = computed(() => BLOG[this.lang() === 'en' ? 'en' : 'hu']);
  protected readonly posts = computed(() => [...this.t().posts].sort((a, b) => b.date.localeCompare(a.date)));
  private readonly seo = inject(SeoService);

  /** Route inputs are available from ngOnInit on. */
  ngOnInit(): void {
    this.seo.set({ title: this.t().seoTitle, description: this.t().seoDescription, path: this.t().base });
  }
}
