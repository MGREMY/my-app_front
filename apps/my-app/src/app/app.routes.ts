import { authGuard, notAuthGuard } from '@/shared/guards/auth.guard';

import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    canActivate: [notAuthGuard],
    loadChildren: () => import('./pages/landing/landing.routes'),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadChildren: () => import('./pages/pages.routes'),
  },
  {
    // Public: the Gateway redirects here when it refuses a login (no session exists)
    path: 'account-unavailable',
    loadChildren: () => import('./pages/account-unavailable/account-unavailable.routes'),
  },
  {
    path: '**',
    loadChildren: () => import('./pages/not-found/not-found.routes'),
  },
];
