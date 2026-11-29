import { authGuard, notAuthGuard } from './auth.guard';
import { hasRoleGuard, HasRoleGuardData } from './has-role.guard';

import { AuthService } from '@/core/api/services/auth';

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

function setup(options: { authenticated: boolean; roles?: string[] }) {
  const authService = {
    isAuthenticated: signal(options.authenticated),
    hasRoles: (roles: string[], mode: 'any' | 'all') =>
      mode === 'any'
        ? roles.some((role) => options.roles?.includes(role))
        : roles.every((role) => options.roles?.includes(role)),
    login: vi.fn(),
  };

  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: AuthService, useValue: authService }],
  });

  return { authService, router: TestBed.inject(Router) };
}

const state = { url: '/dashboard/users' } as RouterStateSnapshot;
const routeWith = (data: Record<string, unknown>) =>
  ({ data }) as unknown as ActivatedRouteSnapshot;
const run = (guard: typeof authGuard, route = routeWith({})) =>
  TestBed.runInInjectionContext(() => guard(route, state));

describe('authGuard', () => {
  it('lets an authenticated user through', () => {
    setup({ authenticated: true });

    expect(run(authGuard)).toBe(true);
  });

  it('sends an anonymous user to the login, coming back to the requested url', () => {
    const { authService } = setup({ authenticated: false });

    expect(run(authGuard)).toBe(false);
    expect(authService.login).toHaveBeenCalledWith('/dashboard/users');
  });
});

describe('notAuthGuard', () => {
  it('redirects an authenticated user to the dashboard', () => {
    const { router } = setup({ authenticated: true });

    const result = run(notAuthGuard) as UrlTree;

    expect(router.serializeUrl(result)).toBe('/dashboard');
  });

  it('lets an anonymous user through', () => {
    setup({ authenticated: false });

    expect(run(notAuthGuard)).toBe(true);
  });
});

describe('hasRoleGuard', () => {
  const route = (data: HasRoleGuardData) => routeWith({ hasRoleGuard: data });

  it('throws an explicit error when the route has no roles', () => {
    setup({ authenticated: true });

    expect(() => run(hasRoleGuard)).toThrow(/hasRoleGuard/);
  });

  it('lets the user through when they have one of the roles (any)', () => {
    setup({ authenticated: true, roles: ['admin'] });

    expect(run(hasRoleGuard, route({ roles: ['admin', 'other'] }))).toBe(true);
  });

  it('requires every role in "all" mode, redirecting to the dashboard otherwise', () => {
    const { router } = setup({ authenticated: true, roles: ['admin'] });

    const result = run(hasRoleGuard, route({ roles: ['admin', 'other'], mode: 'all' })) as UrlTree;

    expect(router.serializeUrl(result)).toBe('/dashboard');
  });

  it('sends an anonymous user to the login', () => {
    const { authService } = setup({ authenticated: false });

    expect(run(hasRoleGuard, route({ roles: ['admin'] }))).toBe(false);
    expect(authService.login).toHaveBeenCalledWith('/dashboard/users');
  });
});
