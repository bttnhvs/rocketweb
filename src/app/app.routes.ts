import { Routes } from '@angular/router';
import audience from './data/audience.json';
import blog from './data/blog.json';
import audienceEn from './data/audience.en.json';
import blogEn from './data/blog.en.json';

/**
 * Every route is lazy-loaded and prerendered to its own static HTML file
 * (app.routes.server.ts), so each page has its own title, description and H1.
 * Trade sub-pages and blog posts are generated from audience(.en).json / blog(.en).json – a new entry = a new page.
 */
export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'arak', loadComponent: () => import('./pages/pricing/pricing').then((m) => m.Pricing) },
  { path: 'munkaim', loadComponent: () => import('./pages/works/works-page').then((m) => m.WorksPage) },
  { path: 'rolam', loadComponent: () => import('./pages/about/about-page').then((m) => m.AboutPage) },
  { path: 'kapcsolat', loadComponent: () => import('./pages/contact/contact-page').then((m) => m.ContactPage) },
  { path: 'blog', loadComponent: () => import('./pages/blog/blog-list').then((m) => m.BlogList) },
  ...blog.map((p) => ({
    path: 'blog/' + p.slug,
    data: { slug: p.slug },
    loadComponent: () => import('./pages/blog/blog-post').then((m) => m.BlogPostPage),
  })),
  ...audience.map((a) => ({
    path: a.slug,
    data: { slug: a.slug },
    loadComponent: () => import('./pages/trade/trade').then((m) => m.Trade),
  })),
  { path: 'adatkezeles', loadComponent: () => import('./pages/legal/privacy').then((m) => m.Privacy) },
  { path: 'impresszum', loadComponent: () => import('./pages/legal/imprint').then((m) => m.Imprint) },
  { path: 'en', loadComponent: () => import('./pages/en/en-home').then((m) => m.EnHome) },
  { path: 'en/pricing', loadComponent: () => import('./pages/en/en-pricing').then((m) => m.EnPricing) },
  { path: 'en/work', loadComponent: () => import('./pages/en/en-work').then((m) => m.EnWork) },
  { path: 'en/about', loadComponent: () => import('./pages/en/en-about').then((m) => m.EnAbout) },
  { path: 'en/contact', loadComponent: () => import('./pages/en/en-contact-page').then((m) => m.EnContactPage) },
  { path: 'en/blog', data: { lang: 'en' }, loadComponent: () => import('./pages/blog/blog-list').then((m) => m.BlogList) },
  ...blogEn.map((p) => ({
    path: 'en/blog/' + p.slug,
    data: { slug: p.slug, lang: 'en' },
    loadComponent: () => import('./pages/blog/blog-post').then((m) => m.BlogPostPage),
  })),
  ...audienceEn.map((a) => ({
    path: 'en/' + a.slug,
    data: { slug: a.slug },
    loadComponent: () => import('./pages/en/en-trade').then((m) => m.EnTrade),
  })),
  { path: 'en/imprint', loadComponent: () => import('./pages/en/en-imprint').then((m) => m.EnImprint) },
  { path: 'en/privacy', loadComponent: () => import('./pages/en/en-privacy').then((m) => m.EnPrivacy) },
  { path: '**', redirectTo: '' },
];
