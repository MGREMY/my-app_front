import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { provideApplicationThemeConfig } from './core/config/app-theme.config';
import { provideApplicationConfig } from '@my-app/core/config/app.config';
import { provideDefaultDatePipeConfig } from '@my-app/core/config/pipe.config';
import { provideStorageConfig } from '@my-app/core/config/storage.config';
import { provideTranslationConfig } from '@my-app/core/config/translation.config';
import { badResponseInterceptor } from '@my-app/core/interceptors/bad-request.interceptor';
import { langInterceptor } from '@my-app/core/interceptors/lang.interceptor';

import { AuthService } from '@/core/api/services/auth';

import { APP_ENVIRONMENT_SERVICE } from '@mgremy/core';

import { provideNgIconsConfig } from '@ng-icons/core';

import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(
      withXsrfConfiguration({
        headerName: 'X-XSRF-TOKEN',
        cookieName: 'XSRF-TOKEN',
      }),
      withInterceptors([langInterceptor, badResponseInterceptor])
    ),
    provideRouter(routes, withComponentInputBinding()),
    provideNgIconsConfig({
      size: '16px',
    }),
    {
      provide: APP_ENVIRONMENT_SERVICE,
      useValue: environment,
    },
    provideApplicationThemeConfig(),
    provideDefaultDatePipeConfig(),
    provideApplicationConfig(),
    provideStorageConfig(),
    provideTranslationConfig(), // Internationalization
    provideAppInitializer(() => inject(AuthService).init()),
  ],
};
