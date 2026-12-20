import { Component } from '@angular/core';
import { SITE } from '../../core/site';
import { SocialLinks } from '../../shared/social-links';

/**
 * Contact block of the English pages (id="contact").
 * Deliberately simpler than the Hungarian form section: e-mail, phone and the
 * social icons – international enquiries are rare, a form would need a second
 * set of validation and e-mail texts.
 */
@Component({
  selector: 'app-en-contact',
  imports: [SocialLinks],
  template: `
    <section id="contact" class="border-t border-line bg-soft">
      <div class="mx-auto flex max-w-page flex-col gap-4 px-gutter py-section">
        <h2 class="m-0 text-4xl">Let's talk about your website<span class="text-berry">.</span></h2>
        <p class="m-0 max-w-[600px] text-muted">Write me an email, call or message me – I will get back to you soon.</p>
        <p class="m-0 flex flex-wrap gap-6 text-lg">
          <a [href]="'mailto:' + site.email" class="font-semibold text-primary">{{ site.email }}</a>
          <a [href]="'tel:' + site.phone" class="font-semibold text-primary">{{ site.phoneDisplay }}</a>
        </p>
        <app-social-links lang="en" />
      </div>
    </section>
  `,
})
export class EnContact {
  protected readonly site = SITE;
}
