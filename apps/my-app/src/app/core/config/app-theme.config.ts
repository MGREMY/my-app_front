import { AppThemeService } from '@my-app/core/services/app-theme.service';

import { APP_THEME_SERVICE } from '@mgremy/core';

import { EnvironmentProviders, inject, provideAppInitializer, Provider } from '@angular/core';

export function provideApplicationThemeConfig(): (Provider | EnvironmentProviders)[] {
  return [
    // useExisting: the token and the class share the same instance
    { provide: APP_THEME_SERVICE, useExisting: AppThemeService },
    provideAppInitializer(() => inject(AppThemeService).init()),
  ];
}
