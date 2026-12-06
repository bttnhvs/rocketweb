import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  // TODO: /arak, /weboldal-fodrasznak …, /adatkezeles, /impresszum, /en
  { path: '**', redirectTo: '' },
];
