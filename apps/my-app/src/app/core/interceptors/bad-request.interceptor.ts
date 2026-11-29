// This interceptor handles HTTP errors

import { ZProblemResponse } from '@/core/api/models/error';
import { AuthService } from '@/core/api/services/auth';

import { MgnpToast } from '@mgremy/ng-primitives/toast';
import { injectToastContext, NgpToastManager } from 'ng-primitives/toast';

import { TranslateService } from '@ngx-translate/core';

import {
  HttpContextToken,
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpRequest,
} from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { catchError, Observable, switchMap, throwError } from 'rxjs';

// Custom error for no network connection
class HttpNoNetworkConnectionError extends Error {
  constructor() {
    super('No network connection');
  }
}

const CSRF_RETRIED = new HttpContextToken<boolean>(() => false);

// Main interceptor function
export function badResponseInterceptor(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  // Pass the request to the next handler and catch errors
  const ngpToastManager = inject(NgpToastManager);
  const translateService = inject(TranslateService);
  const authService = inject(AuthService);

  const translate = (key: string, params?: Record<string, unknown> | undefined): string => {
    const translated = translateService.instant(key, params);
    // ngx-translate returns the key itself when it has no translation (code unknown to the front)
    return translated === key ? translateService.instant('misc.error.error') : translated;
  };

  return next(req).pipe(
    catchError((error) => {
      // If there is no network connection, throw a custom error
      if (error instanceof HttpErrorResponse) {
        if (error.status === 0 || error.error instanceof ProgressEvent) {
          ngpToastManager.show(ErrorToastComponent, {
            context: {
              title: translate('misc.error.no_connection'),
              description: req.url,
            } satisfies ErrorToastContext,
          });

          throw new HttpNoNetworkConnectionError();
        }

        if (error.status === 401) {
          if (req.url !== '/bff/user') {
            ngpToastManager.show(ErrorToastComponent, {
              context: {
                title: translate('misc.error.session_expired'),
              } satisfies ErrorToastContext,
            });

            authService.clear();
            authService.login();
          }

          return throwError(() => error);
        }

        if (error.status === 403) {
          if (
            !req.context.get(CSRF_RETRIED) &&
            ZProblemResponse.safeParse(error.error).data?.code === 'csrf_token_invalid'
          ) {
            return authService.init().pipe(
              switchMap(() =>
                next(
                  req.clone({
                    context: req.context.set(CSRF_RETRIED, true),
                  })
                )
              )
            );
          }

          ngpToastManager.show(ErrorToastComponent, {
            context: {
              title: translate('misc.error.forbidden'),
            } satisfies ErrorToastContext,
          });

          return throwError(() => error);
        }

        if (error.status === 502) {
          ngpToastManager.show(ErrorToastComponent, {
            context: {
              title: translate('misc.error.service_unavailable'),
            } satisfies ErrorToastContext,
          });

          console.warn('Service unavailable');

          return throwError(() => error);
        } else if (error.status >= 500) {
          ngpToastManager.show(ErrorToastComponent, {
            context: { title: translate('misc.error.error') } satisfies ErrorToastContext,
          });
        }

        const problem = ZProblemResponse.safeParse(error.error);

        if (problem.success && problem.data.code) {
          ngpToastManager.show(ErrorToastComponent, {
            context: {
              title: translate(`errors.${problem.data.code}`, problem.data.params),
              errors: problem.data.errors?.map((e) => ({
                field: e.pointer.split('/').at(-1) ?? e.pointer,
                message: translate(`errors.validation.${e.code}`, e.params),
              })),
            } satisfies ErrorToastContext,
          });
        }
      }

      return throwError(() => error);
    })
  );
}

type ErrorToastContext = {
  title: string;
  description?: string | undefined;
  errors?: { field: string; message: string }[] | undefined;
};

@Component({
  imports: [],
  template: `
    <div class="flex flex-col gap-1">
      <p class="text-danger text-lg font-semibold transition-colors">{{ context.title }}</p>
      @if (context.description) {
        <p class="text-danger transition-colors">{{ context.description }}</p>
      }
      @if (context.errors?.length) {
        <ul>
          @for (error of context.errors; track $index) {
            <li class="text-danger ml-2">
              <span class="font-semibold">{{ error.field }}</span> : {{ error.message }}
            </li>
          }
        </ul>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    mgnpToast: '',
    'data-mgnp-component': 'mgnp-toast',
  },
  hostDirectives: [MgnpToast],
})
class ErrorToastComponent {
  protected readonly context = injectToastContext<ErrorToastContext>();
}
