import { ROLES } from '@/core/constants/role';

import { Location } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of, tap } from 'rxjs';

/** BFF endpoint returning the session's user, 401 when there is no session */
export const BFF_USER_URL = '/bff/user';
export const BFF_LOGIN_URL = '/bff/login';

export type BffUser = {
  sub: string;
  name?: string | undefined;
  email?: string | undefined;
  roles: string[] | undefined;
  logoutUrl: string;
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly _http = inject(HttpClient);
  private readonly _location = inject(Location);

  private readonly _user = signal<BffUser | undefined>(undefined);

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== undefined);
  readonly isAdmin = computed(() => this.hasRoles(ROLES.ADMIN));

  /**
   * Loads the session's user. Never errors: without a usable session the user is considered anonymous.
   * A 401 is the normal "no session" answer; any other failure is logged.
   */
  init(): Observable<void> {
    return this._http.get<BffUser>(BFF_USER_URL).pipe(
      tap((user) => this._user.set(user)),
      catchError((error: unknown) => {
        if (!(error instanceof HttpErrorResponse && error.status === 401)) {
          console.error('Unable to load the session user', error);
        }

        this._user.set(undefined);
        return of(undefined);
      }),
      map(() => void 0)
    );
  }

  hasRoles(roles: string): boolean;
  hasRoles(roles: string[], mode: 'any' | 'all'): boolean;
  hasRoles(roles: string | string[], mode: 'any' | 'all' = 'any'): boolean {
    const userRoles = this._user()?.roles ?? [];

    if (!Array.isArray(roles)) {
      return userRoles.includes(roles);
    }

    return mode === 'any'
      ? roles.some((role) => userRoles.includes(role))
      : roles.every((role) => userRoles.includes(role));
  }

  /**
   * Redirects to the BFF login, which comes back to `routerUrl` (an app route such as `/dashboard`) or, by default,
   * to the current page.
   */
  login(routerUrl?: string | undefined): void {
    const returnUrl =
      routerUrl !== undefined
        ? this._location.prepareExternalUrl(routerUrl)
        : `${location.pathname}${location.search}`;

    location.href = `${BFF_LOGIN_URL}?returnUrl=${encodeURIComponent(returnUrl)}`;
  }

  logout(): void {
    const user = this._user();
    if (user) location.href = user.logoutUrl;
  }

  clear(): void {
    this._user.set(undefined);
  }
}
