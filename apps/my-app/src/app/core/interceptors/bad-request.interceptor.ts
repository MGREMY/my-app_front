// This interceptor handles HTTP errors: it shows a single toast per error and handles session / CSRF expiry

import { ZProblemResponse } from '@/core/api/models/error';
import { AuthService, BFF_USER_URL } from '@/core/api/services/auth';
import { showAppToast } from '@/shared/components/toast.component';

import { NgpToastManager } from 'ng-primitives/toast';

import { TranslateService } from '@ngx-translate/core';

import {
  HttpContextToken,
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, Observable, switchMap, throwError } from 'rxjs';

/** Error emitted instead of the `HttpErrorResponse` when the server could not be reached */
export class HttpNoNetworkConnectionError extends Error {
  constructor() {
    super('No network connection');
    this.name = 'HttpNoNetworkConnectionError';
  }
}

const CSRF_RETRIED = new HttpContextToken<boolean>(() => false);

export function badResponseInterceptor(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  const ngpToastManager = inject(NgpToastManager);
  const translateService = inject(TranslateService);
  const authService = inject(AuthService);

  const translate = (key: string, params?: Record<string, unknown> | undefined): string => {
    const translated = translateService.instant(key, params);
    // ngx-translate returns the key itself when it has no translation (code unknown to the front)
    return translated === key ? translateService.instant('misc.error.error') : translated;
  };

  const toast = (title: string, extra?: { description?: string }): void =>
    showAppToast(ngpToastManager, { title, ...extra });

  // The retried request (CSRF) goes through the same error handling
  const send = (request: HttpRequest<unknown>): Observable<HttpEvent<unknown>> =>
    next(request).pipe(catchError((error: unknown) => handleError(request, error)));

  const handleError = (
    req: HttpRequest<unknown>,
    error: unknown
  ): Observable<never> | Observable<HttpEvent<unknown>> => {
    if (!(error instanceof HttpErrorResponse)) {
      return throwError(() => error);
    }

    // Server unreachable
    if (error.status === 0 || error.error instanceof ProgressEvent) {
      toast(translate('misc.error.no_connection'), { description: req.url });

      return throwError(() => new HttpNoNetworkConnectionError());
    }

    // Session expired: back to the login page (the BFF user endpoint answers 401 when there is no session at all)
    if (error.status === 401) {
      if (req.url !== BFF_USER_URL) {
        toast(translate('misc.error.session_expired'));

        authService.clear();
        authService.login();
      }

      return throwError(() => error);
    }

    const problem = ZProblemResponse.safeParse(error.error);

    if (error.status === 403) {
      // The anti-forgery token changes with the session: reload it through the BFF and retry once
      if (!req.context.get(CSRF_RETRIED) && problem.data?.code === 'csrf_token_invalid') {
        return authService
          .init()
          .pipe(switchMap(() => send(req.clone({ context: req.context.set(CSRF_RETRIED, true) }))));
      }

      toast(translate('misc.error.forbidden'));

      return throwError(() => error);
    }

    // Raised by the Gateway when the API is down
    if (error.status === 502) {
      toast(translate('misc.error.service_unavailable'));

      return throwError(() => error);
    }

    // A single toast per error: the API's ProblemDetails when it carries a code, a generic one otherwise
    if (problem.success && problem.data.code) {
      showAppToast(ngpToastManager, {
        title: translate(`errors.${problem.data.code}`, problem.data.params),
        errors: problem.data.errors?.map((e) => ({
          field: e.pointer.split('/').at(-1) ?? e.pointer,
          message: translate(`errors.validation.${e.code}`, e.params),
        })),
      });
    } else if (error.status >= 500) {
      toast(translate('misc.error.error'));
    }

    return throwError(() => error);
  };

  return send(req);
}
