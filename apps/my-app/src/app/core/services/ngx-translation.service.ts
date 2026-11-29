import { AVAILABLE_LANGUAGES, isAvailableLanguage } from '@my-app/core/constants/languages';

import { APP_CONFIG_SERVICE, APP_STORAGE_SERVICE, ITranslationService } from '@mgremy/core';

import { TranslateService } from '@ngx-translate/core';

import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NgxTranslationService implements ITranslationService {
  private readonly _storageService = inject(APP_STORAGE_SERVICE);
  private readonly _appConfigService = inject(APP_CONFIG_SERVICE);
  private readonly _translationService = inject(TranslateService);
  private readonly _document = inject(DOCUMENT);

  private readonly _storageKeys = {
    lang: 'translation.lang',
  };

  private readonly _currentLanguage = signal(this.resolveInitialLanguage());
  public readonly currentLanguage = this._currentLanguage.asReadonly();

  /** Last language asked for: a request completing after a newer selection must not overwrite it */
  private _requestedLanguage?: string;

  /** Loads the current language; returned to the app initializer so that the first render is translated */
  public init(): Observable<void> {
    return this.use(this._currentLanguage());
  }

  public setLanguage(code: string): void {
    if (!isAvailableLanguage(code)) {
      console.warn(`Unknown language "${code}"`);
      return;
    }

    this.use(code).subscribe({
      error: (error: unknown) => console.error(`Could not load the "${code}" translations`, error),
    });
  }

  public instant(key: string, params?: Record<string, string>): string;
  public instant(key: string[], params?: Record<string, string>): string[];
  public instant(key: string | string[], params?: Record<string, string>): string | string[] {
    return this._translationService.instant(key, params);
  }

  /** The language is only committed (signal, storage, <html lang>) once its translations are loaded */
  private use(code: string): Observable<void> {
    this._requestedLanguage = code;

    return this._translationService.use(code).pipe(
      tap(() => {
        if (this._requestedLanguage !== code) return;

        this._currentLanguage.set(code);
        this._storageService.setItem(this._storageKeys.lang, code);
        this._document.documentElement.lang = code;
      }),
      map(() => void 0)
    );
  }

  /** Stored language, then the configured default, then the first available language */
  private resolveInitialLanguage(): string {
    const stored = this._storageService.getItem(this._storageKeys.lang);
    if (isAvailableLanguage(stored)) return stored;

    const configured = this._appConfigService.defaultLanguage;
    if (isAvailableLanguage(configured)) return configured;

    return AVAILABLE_LANGUAGES[0]?.code ?? configured;
  }
}
