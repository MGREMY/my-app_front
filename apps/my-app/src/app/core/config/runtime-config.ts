import { InjectionToken } from '@angular/core';
import * as z from 'zod';

/**
 * Values read at startup from `assets/config.json`.
 *
 * In the Docker image, the placeholders of that file (`${APP_*}`) are replaced by the container's environment
 * variables (see `docker/my-app/runtime-config.sh`). A value that is still a placeholder or empty (dev server,
 * variable not set) is ignored and the value of `environment.ts` is used instead.
 */
const ZRuntimeValue = z
  .string()
  .optional()
  .transform((value) =>
    value === undefined || value === '' || value.startsWith('${') ? undefined : value
  );

export const ZRuntimeConfig = z.object({
  API_URL: ZRuntimeValue,
  DEFAULT_LANGUAGE: ZRuntimeValue,
});

export type RuntimeConfig = z.infer<typeof ZRuntimeConfig>;

export const RUNTIME_CONFIG = new InjectionToken<RuntimeConfig>('RUNTIME_CONFIG');

export async function loadRuntimeConfig(url = 'assets/config.json'): Promise<RuntimeConfig> {
  const response = await fetch(url, { cache: 'no-cache' });

  if (!response.ok) {
    throw new Error(`Unable to load ${url} (HTTP ${response.status})`);
  }

  return ZRuntimeConfig.parse(await response.json());
}
