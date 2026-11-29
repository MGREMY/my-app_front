import { AVAILABLE_LANGUAGES } from '@my-app/core/constants/languages';
import { AppThemeService } from '@my-app/core/services/app-theme.service';
import { AppNavbarContent } from '@my-app/shared/components/navbar/navbar-content.directive';
import { AppNavbarItem } from '@my-app/shared/components/navbar/navbar-item.directive';
import { AppNavbar } from '@my-app/shared/components/navbar/navbar.directive';

import { AuthService } from '@/core/api/services/auth';

import { APP_TRANSLATION_SERVICE } from '@mgremy/core';
import { MgnpMenu, MgnpMenuItem, MgnpMenuTrigger } from '@mgremy/ng-primitives/menu';

import { NgIcon, provideIcons } from '@ng-icons/core';
import { flagFr, flagUs } from '@ng-icons/flag-icons';
import { heroBars4, heroMoon, heroSun, heroUserCircle } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';

import { TitleCasePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [
    AppNavbar,
    AppNavbarContent,
    AppNavbarItem,
    MgnpMenu,
    MgnpMenuTrigger,
    MgnpMenuItem,
    NgIcon,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
    TitleCasePipe,
  ],
  templateUrl: './app.component.html',
  providers: [provideIcons({ flagFr, flagUs, heroUserCircle, heroBars4, heroMoon, heroSun })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AppComponent {
  private readonly _translationService = inject(APP_TRANSLATION_SERVICE);
  protected readonly _authService = inject(AuthService);
  protected readonly _themeService = inject(AppThemeService);

  protected readonly _availableLanguages = AVAILABLE_LANGUAGES;

  protected readonly _currentLanguage = computed(() =>
    this._availableLanguages.find((x) => x.code === this._translationService.currentLanguage())
  );

  onSetLang(code: string): void {
    this._translationService.setLanguage(code);
  }
}
