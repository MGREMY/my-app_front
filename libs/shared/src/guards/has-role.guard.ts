import { AuthService } from '@/core/api/services/auth';

import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn } from '@angular/router';

/**
 * Check if connected user has role
 *
 * @remarks
 * This guards waits for `hasRoleGuard.roles` as data from angular route (as shown in the example)
 * The behavior can be changed between `any` and `all`
 *
 * `any` checks if the user has at least one role provided
 *
 * `all` checks if the user has every role provided
 *
 * @example
  {
    path: 'feat',
    loadChildren: () => import('./feat/feat.routes'),
    canActivate: [hasRoleGuard],
    data: {
      hasRoleGuard: {
        mode: 'any',
        roles: [roles.Admin],
      },
    },
  },
 */
export const hasRoleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const roles: string[] | undefined = route.data['hasRoleGuard']['roles'];
  const mode: 'all' | 'any' = route.data['hasRoleGuard']['mode'] ?? 'any';

  if (roles === undefined) throw new Error('Role must be passed');

  const authService = inject(AuthService);

  return authService.hasRoles(roles, mode);
};
