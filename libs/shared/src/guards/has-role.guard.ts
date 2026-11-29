import { AuthService } from '@/core/api/services/auth';

import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
} from '@angular/router';

export type HasRoleGuardData = {
  roles: string[];
  mode?: 'all' | 'any' | undefined;
};

/**
 * Check if connected user has role
 *
 * @remarks
 * This guards waits for `hasRoleGuard` as data from angular route (as shown in the example)
 * The behavior can be changed between `any` (default) and `all`
 *
 * `any` checks if the user has at least one role provided
 *
 * `all` checks if the user has every role provided
 *
 * When the user lacks the roles, they are redirected to the dashboard (or to the login page if not authenticated).
 *
 * @example
  {
    path: 'feat',
    loadChildren: () => import('./feat/feat.routes'),
    canActivate: [hasRoleGuard],
    data: {
      hasRoleGuard: {
        mode: 'any',
        roles: [ROLES.ADMIN],
      } satisfies HasRoleGuardData,
    },
  },
 */
export const hasRoleGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const data = route.data['hasRoleGuard'] as HasRoleGuardData | undefined;

  if (data === undefined || data.roles.length === 0) {
    throw new Error('hasRoleGuard: `data.hasRoleGuard.roles` must be set on the route');
  }

  const authService = inject(AuthService);

  if (authService.hasRoles(data.roles, data.mode ?? 'any')) {
    return true;
  }

  if (!authService.isAuthenticated()) {
    authService.login(state.url);
    return false;
  }

  return inject(Router).createUrlTree(['/', 'dashboard']);
};
