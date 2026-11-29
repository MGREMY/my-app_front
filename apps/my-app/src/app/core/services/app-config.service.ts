import { RUNTIME_CONFIG } from '@my-app/core/config/runtime-config';

import { APP_ENVIRONMENT_SERVICE, IAppConfigService } from '@mgremy/core';

import { inject, Injectable } from '@angular/core';

/**
 * Runtime values (`assets/config.json`) take precedence over the build-time `environment`.
 *
 * `appUrl`, `appBaseHref` and `auth*` are required by `IAppConfigService` but are not configurable at runtime:
 * the base href is set at build time (`baseHref` in project.json) and authentication is handled by the BFF.
 */
@Injectable({ providedIn: 'root' })
export class AppConfigService implements IAppConfigService {
  private readonly _environment = inject(APP_ENVIRONMENT_SERVICE);
  private readonly _runtimeConfig = inject(RUNTIME_CONFIG);

  get apiUrl(): string {
    return this._runtimeConfig.API_URL ?? this._environment.apiUrl;
  }

  get defaultLanguage(): string {
    return this._runtimeConfig.DEFAULT_LANGUAGE ?? this._environment.defaultLanguage;
  }

  get appUrl(): string {
    return this._environment.appUrl;
  }

  get appBaseHref(): string {
    return this._environment.appBaseHref;
  }

  get authUrl(): string {
    return this._environment.authUrl;
  }

  get authRealm(): string {
    return this._environment.authRealm;
  }

  get authClientId(): string {
    return this._environment.authClientId;
  }
}
