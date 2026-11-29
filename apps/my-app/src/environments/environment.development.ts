import { Environment } from '@mgremy/core';

/**
 * Build-time defaults. `apiUrl` and `defaultLanguage` can be overridden at runtime (assets/config.json).
 *
 * `appUrl`, `appBaseHref` and `auth*` are required by the `Environment` type of @mgremy/core but unused:
 * the base href is set by `baseHref` in project.json and authentication is handled by the BFF.
 */
export const environment: Environment = {
  production: false,
  appUrl: '',
  appBaseHref: '/app/',
  apiUrl: '/api',
  defaultLanguage: 'fr-FR',
  authUrl: '',
  authRealm: '',
  authClientId: '',
};
