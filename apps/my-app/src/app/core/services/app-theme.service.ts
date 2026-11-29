import { APP_STORAGE_SERVICE, AppTheme, IAppThemeService } from '@mgremy/core';

import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AppThemeService implements IAppThemeService {
  private readonly _storageService = inject(APP_STORAGE_SERVICE);
  private readonly _document = inject(DOCUMENT);
  private readonly _storageKeys = {
    theme: 'theme.current',
  };

  private readonly _theme = signal<AppTheme>(this.getTheme());
  readonly theme = this._theme.asReadonly();

  /** Applies the stored (or system) theme: called by an app initializer, before the first render */
  init(): void {
    this.apply(this._theme());
  }

  /** Stored theme, or the system preference when the user never chose one */
  getTheme(): AppTheme {
    const storageValue = this._storageService.getItem(this._storageKeys.theme);

    if (storageValue === 'light' || storageValue === 'dark') {
      return storageValue;
    }

    return this._document.defaultView?.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  setTheme(key: AppTheme): void {
    this._storageService.setItem(this._storageKeys.theme, key);
    this._theme.set(key);
    this.apply(key);
  }

  toggle(): void {
    this.setTheme(this._theme() === 'dark' ? 'light' : 'dark');
  }

  private apply(key: AppTheme): void {
    this._document.documentElement.classList.toggle('dark', key === 'dark');
  }
}
