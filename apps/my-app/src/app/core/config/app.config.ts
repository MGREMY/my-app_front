import { AppConfigService } from '@my-app/core/services/app-config.service';

import { APP_CONFIG_SERVICE } from '@mgremy/core';

import { Provider } from '@angular/core';

export function provideApplicationConfig(): Provider[] {
  // The base href comes from <base href> in index.html, set at build time by `baseHref` (project.json)
  return [{ provide: APP_CONFIG_SERVICE, useClass: AppConfigService }];
}
