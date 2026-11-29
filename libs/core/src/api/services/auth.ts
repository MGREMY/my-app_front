import { ROLES } from '@/core/constants/role';

import { Location } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of, tap } from 'rxjs';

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

  init(): Observable<void> {
    return this._http.get<BffUser>('/bff/user').pipe(
      tap((user) => this._user.set(user)),
      catchError(() => {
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

    if (Array.isArray(roles)) {
      if (mode === 'any') {
        return userRoles.some((role) => roles.includes(role));
      } else {
        return userRoles.filter((role) => roles.includes(role)).length === roles.length;
      }
    } else {
      return userRoles.includes(roles);
    }
  }

  login(routerUrl = `${location.pathname}${location.search}`): void {
    const returnUrl =
      routerUrl !== undefined
        ? this._location.prepareExternalUrl(routerUrl)
        : `${location.pathname}${location.search}`;

    location.href = `/bff/login?returnUrl=${encodeURIComponent(returnUrl)}`;
  }

  logout(): void {
    const user = this._user();
    if (user) location.href = user.logoutUrl;
  }

  clear(): void {
    this._user.set(undefined);
  }
}
