import { NgxTranslationService } from '@my-app/core/services/ngx-translation.service';

import { APP_TRANSLATION_SERVICE } from '@mgremy/core';

import { provideTranslateService, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { registerLocaleData } from '@angular/common';
import { HttpBackend, HttpClient } from '@angular/common/http';
import localeUS from '@angular/common/locales/en';
import localeFR from '@angular/common/locales/fr';
import { EnvironmentProviders, inject, provideAppInitializer, Provider } from '@angular/core';

export function provideTranslationConfig(): (Provider | EnvironmentProviders)[] {
  registerLocaleData(localeFR);
  registerLocaleData(localeUS);

  return [
    provideTranslateService({
      loader: {
        provide: TranslateLoader,
        // HttpBackend: translation files bypass the interceptors (no error toast before translations exist)
        useFactory: (handler: HttpBackend) =>
          new TranslateHttpLoader(new HttpClient(handler), 'i18n/', '.json'),
        deps: [HttpBackend],
      },
    }),
    // useExisting: the token and the class share the same instance
    { provide: APP_TRANSLATION_SERVICE, useExisting: NgxTranslationService },
    provideAppInitializer(() => inject(NgxTranslationService).init()),
  ];
}
