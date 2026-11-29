import { AuthService, BFF_USER_URL, BffUser } from './auth';

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

const user: BffUser = {
  sub: '1',
  email: 'jane@example.com',
  roles: ['admin'],
  logoutUrl: '/bff/logout?sid=1',
};

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads the session user', async () => {
    const init = firstValueFrom(service.init());
    http.expectOne(BFF_USER_URL).flush(user);
    await init;

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
  });

  it('is anonymous on 401, without logging an error', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const init = firstValueFrom(service.init());
    http.expectOne(BFF_USER_URL).flush(null, { status: 401, statusText: 'Unauthorized' });
    await init;

    expect(service.isAuthenticated()).toBe(false);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('is anonymous and logs the error on any other failure', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const init = firstValueFrom(service.init());
    http.expectOne(BFF_USER_URL).flush(null, { status: 500, statusText: 'Server error' });
    await init;

    expect(service.isAuthenticated()).toBe(false);
    expect(consoleError).toHaveBeenCalled();
  });

  it('checks roles in "any" and "all" modes', async () => {
    const init = firstValueFrom(service.init());
    http.expectOne(BFF_USER_URL).flush(user);
    await init;

    expect(service.hasRoles('admin')).toBe(true);
    expect(service.hasRoles(['admin', 'other'], 'any')).toBe(true);
    expect(service.hasRoles(['admin', 'other'], 'all')).toBe(false);
  });
});
