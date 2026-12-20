import { Routes } from '@angular/router';
import audience from './data/audience.json';

/**
 * Every route is lazy-loaded and prerendered to its own static HTML file
 * (app.routes.server.ts), so each page has its own title, description and H1.
 * Trade sub-pages are generated from audience.json – a new trade there = a new page.
 */
export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'arak', loadComponent: () => import('./pages/pricing/pricing').then((m) => m.Pricing) },
  { path: 'munkaim', loadComponent: () => import('./pages/works/works-page').then((m) => m.WorksPage) },
  { path: 'rolam', loadComponent: () => import('./pages/about/about-page').then((m) => m.AboutPage) },
  ...audience.map((a) => ({
    path: a.slug,
    data: { slug: a.slug },
    loadComponent: () => import('./pages/trade/trade').then((m) => m.Trade),
  })),
  { path: 'adatkezeles', loadComponent: () => import('./pages/legal/privacy').then((m) => m.Privacy) },
  { path: 'impresszum', loadComponent: () => import('./pages/legal/imprint').then((m) => m.Imprint) },
  { path: 'en', loadComponent: () => import('./pages/en/en-home').then((m) => m.EnHome) },
  { path: '**', redirectTo: '' },
];
