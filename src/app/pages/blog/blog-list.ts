import { Component, OnInit, computed, inject, input } from '@angular/core';
import { BlogCover } from './blog-cover';
import { BLOG, Lang } from './blog-text';
import { RevealDirective } from '../../shared/reveal.directive';
import { PageIntro } from '../../shared/page-intro';
import { ContactSection } from '../../sections/contact';
import { SeoService } from '../../core/seo.service';

/**
 * /blog and /en/blog – list of posts, newest first (blog.json / blog.en.json).
 * The language comes from the route's `data: { lang }`.
 */
@Component({
  selector: 'app-blog-list',
  imports: [PageIntro, ContactSection, BlogCover, RevealDirective],
  template: `
    <app-page-intro [eyebrow]="t().eyebrow" [title]="t().title" [intro]="t().intro" />

    <section class="bg-soft">
      <!-- Two cards per row from md, three from lg: cover on top, summary below. -->
      <ul class="mx-auto m-0 grid max-w-page list-none gap-6 px-gutter py-section md:grid-cols-2 lg:grid-cols-3">
        @for (post of posts(); track post.slug) {
          <!-- Delay per column (2 or 3 per row), so each row comes in from left to right. -->
          <li appReveal="rise" class="md:max-lg:even:delay-120 lg:nth-[3n]:delay-240 lg:nth-[3n+2]:delay-120">
            <a
              [href]="t().base + '/' + post.slug"
              class="post-card flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface no-underline transition-transform duration-300 motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1"
            >
              <!-- Shorter cover (16:7) so a whole card fits on a 1536×730 laptop screen. -->
              <span class="block aspect-[16/7] overflow-hidden [&_svg]:size-full"><app-blog-cover [theme]="post.cover" /></span>
              <span class="flex grow flex-col gap-3 p-6">
                <span class="self-start rounded-full bg-soft px-3 py-1 text-xs font-semibold text-primary">{{ post.tag }}</span>
                <span class="font-display text-[1.35rem] leading-tight font-semibold text-text">{{ post.title }}</span>
                <span class="line-clamp-2 text-muted">{{ post.description }}</span>
                <span class="text-sm text-subtle">
                  <time [attr.datetime]="post.date">{{ t().formatDate(post.date) }}</time>
                  · {{ t().minutes(post.readingMinutes) }}
                </span>
                <span class="mt-auto font-semibold text-primary">{{ t().read }}</span>
              </span>
            </a>
          </li>
        }
      </ul>
    </section>

    <app-contact [lang]="lang() === 'en' ? 'en' : 'hu'" />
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
