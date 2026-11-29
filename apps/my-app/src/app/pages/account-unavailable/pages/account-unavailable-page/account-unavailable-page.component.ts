import { AuthService } from '@/core/api/services/auth';

import { MgnpButton } from '@mgremy/ng-primitives/button';

import { TranslatePipe } from '@ngx-translate/core';

import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Shown by the Gateway when a login is refused after the identity provider accepted it (deleted account, API
 * unreachable): no session was created and the Keycloak session was ended, so signing in again asks for credentials.
 */
@Component({
  imports: [MgnpButton, RouterLink, TranslatePipe],
  templateUrl: './account-unavailable-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AccountUnavailablePageComponent {
  protected readonly _authService = inject(AuthService);
}
