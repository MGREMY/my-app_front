import { NgxTranslationService } from './ngx-translation.service';

import { APP_CONFIG_SERVICE, APP_STORAGE_SERVICE } from '@mgremy/core';

import { TranslateService } from '@ngx-translate/core';

import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Subject } from 'rxjs';

function setup() {
  const requests = new Map<string, Subject<unknown>>();
  const translateService = {
    use: vi.fn((code: string) => {
      const request = new Subject<unknown>();
      requests.set(code, request);
      return request;
    }),
  };
  const storage = new Map<string, string>([['translation.lang', 'fr-FR']]);
  const storageService = {
    getItem: (key: string) => storage.get(key),
    setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
  };

  TestBed.configureTestingModule({
    providers: [
      { provide: TranslateService, useValue: translateService },
      { provide: APP_STORAGE_SERVICE, useValue: storageService },
      { provide: APP_CONFIG_SERVICE, useValue: { defaultLanguage: 'fr-FR' } },
    ],
  });

  const service = TestBed.inject(NgxTranslationService);
  const document = TestBed.inject(DOCUMENT);

  /** Simulates the translation file of `code` being loaded */
  const load = (code: string) => {
    requests.get(code)?.next({});
    requests.get(code)?.complete();
  };

  return { service, document, storage, requests, load };
}

describe('NgxTranslationService', () => {
  it('commits the initial language once its translations are loaded', async () => {
    const { service, document, load } = setup();

    const init = firstValueFrom(service.init());
    load('fr-FR');
    await init;

    expect(service.currentLanguage()).toBe('fr-FR');
    expect(document.documentElement.lang).toBe('fr-FR');
  });

  it('keeps the active language until the new translations are loaded', () => {
    const { service, document, storage, load } = setup();
    service.init().subscribe();
    load('fr-FR');

    service.setLanguage('en-US');

    expect(service.currentLanguage()).toBe('fr-FR');
    expect(document.documentElement.lang).toBe('fr-FR');

    load('en-US');

    expect(service.currentLanguage()).toBe('en-US');
    expect(document.documentElement.lang).toBe('en-US');
    expect(storage.get('translation.lang')).toBe('en-US');
  });

  it('keeps the active language when loading fails', () => {
    const { service, document, storage, requests, load } = setup();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    service.init().subscribe();
    load('fr-FR');

    service.setLanguage('en-US');
    requests.get('en-US')?.error(new Error('404'));

    expect(service.currentLanguage()).toBe('fr-FR');
    expect(document.documentElement.lang).toBe('fr-FR');
    expect(storage.get('translation.lang')).toBe('fr-FR');
  });

  it('ignores a request completing after a newer selection', () => {
    const { service, load } = setup();
    service.init().subscribe();
    load('fr-FR');

    service.setLanguage('en-US');
    service.setLanguage('fr-FR');
    load('fr-FR');
    load('en-US');

    expect(service.currentLanguage()).toBe('fr-FR');
  });

  it('ignores an unknown language', () => {
    const { service } = setup();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    service.setLanguage('xx-XX');

    expect(service.currentLanguage()).toBe('fr-FR');
  });
});
