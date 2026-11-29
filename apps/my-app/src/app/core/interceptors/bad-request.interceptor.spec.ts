import { badResponseInterceptor, HttpNoNetworkConnectionError } from './bad-request.interceptor';

import { AuthService, BFF_USER_URL } from '@/core/api/services/auth';

import { NgpToastManager } from 'ng-primitives/toast';

import { TranslateService } from '@ngx-translate/core';

import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';

const KNOWN_KEYS = new Set([
  'misc.error.error',
  'misc.error.forbidden',
  'misc.error.session_expired',
  'errors.user_not_found',
]);

function setup() {
  const toastManager = { show: vi.fn() };
  const authService = { clear: vi.fn(), login: vi.fn(), init: vi.fn(() => of(undefined)) };

  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([badResponseInterceptor])),
      provideHttpClientTesting(),
      { provide: NgpToastManager, useValue: toastManager },
      { provide: AuthService, useValue: authService },
      // Returns the key itself when unknown, as ngx-translate does
      {
        provide: TranslateService,
        useValue: { instant: (key: string) => (KNOWN_KEYS.has(key) ? `t(${key})` : key) },
      },
    ],
  });

  const http = TestBed.inject(HttpClient);
  const controller = TestBed.inject(HttpTestingController);
  const toastTitles = () =>
    toastManager.show.mock.calls.map(([, options]) => options.context.title as string);

  return { http, controller, authService, toastTitles };
}

const problem = (status: number, code?: string) => ({
  type: 'about:blank',
  title: 'Problem',
  status,
  ...(code ? { code } : {}),
});

describe('badResponseInterceptor', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('shows a single toast for a 5xx carrying a ProblemDetails code', async () => {
    const { http, controller, toastTitles } = setup();

    const request = firstValueFrom(http.get('/api/users/1'));
    controller
      .expectOne('/api/users/1')
      .flush(problem(500, 'user_not_found'), { status: 500, statusText: 'Error' });

    await expect(request).rejects.toBeDefined();
    expect(toastTitles()).toEqual(['t(errors.user_not_found)']);
  });

  it('falls back to the generic message for an unknown code', async () => {
    const { http, controller, toastTitles } = setup();

    const request = firstValueFrom(http.get('/api/users/1'));
    controller
      .expectOne('/api/users/1')
      .flush(problem(400, 'unknown_code'), { status: 400, statusText: 'Bad request' });

    await expect(request).rejects.toBeDefined();
    expect(toastTitles()).toEqual(['t(misc.error.error)']);
  });

  it('shows a generic toast for a 5xx without ProblemDetails', async () => {
    const { http, controller, toastTitles } = setup();

    const request = firstValueFrom(http.get('/api/users'));
    controller.expectOne('/api/users').flush('oops', { status: 500, statusText: 'Error' });

    await expect(request).rejects.toBeDefined();
    expect(toastTitles()).toEqual(['t(misc.error.error)']);
  });

  it('redirects to the login on 401, except for the BFF user endpoint', async () => {
    const { http, controller, authService, toastTitles } = setup();

    const apiRequest = firstValueFrom(http.get('/api/users'));
    controller.expectOne('/api/users').flush(null, { status: 401, statusText: 'Unauthorized' });
    await expect(apiRequest).rejects.toBeDefined();

    const userRequest = firstValueFrom(http.get(BFF_USER_URL));
    controller.expectOne(BFF_USER_URL).flush(null, { status: 401, statusText: 'Unauthorized' });
    await expect(userRequest).rejects.toBeDefined();

    expect(authService.login).toHaveBeenCalledTimes(1);
    expect(toastTitles()).toEqual(['t(misc.error.session_expired)']);
  });

  it('reloads the anti-forgery token and retries once on csrf_token_invalid', async () => {
    const { http, controller, authService, toastTitles } = setup();

    const request = firstValueFrom(http.delete('/api/users/1'));
    controller
      .expectOne('/api/users/1')
      .flush(problem(403, 'csrf_token_invalid'), { status: 403, statusText: 'Forbidden' });
    controller.expectOne('/api/users/1').flush({});

    await expect(request).resolves.toEqual({});
    expect(authService.init).toHaveBeenCalledTimes(1);
    expect(toastTitles()).toEqual([]);
  });

  it('does not retry twice when the anti-forgery token is still invalid', async () => {
    const { http, controller, toastTitles } = setup();

    const request = firstValueFrom(http.delete('/api/users/1'));
    for (let i = 0; i < 2; i++) {
      controller
        .expectOne('/api/users/1')
        .flush(problem(403, 'csrf_token_invalid'), { status: 403, statusText: 'Forbidden' });
    }

    await expect(request).rejects.toBeDefined();
    expect(toastTitles()).toEqual(['t(misc.error.forbidden)']);
  });

  it('emits HttpNoNetworkConnectionError when the server is unreachable', async () => {
    const { http, controller } = setup();

    const request = firstValueFrom(http.get('/api/users'));
    controller.expectOne('/api/users').error(new ProgressEvent('error'));

    await expect(request).rejects.toBeInstanceOf(HttpNoNetworkConnectionError);
  });
});
