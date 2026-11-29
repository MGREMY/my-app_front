import { AuthService } from '@/core/api/services/auth';

import { MgnpButton } from '@mgremy/ng-primitives/button';

import { TranslatePipe } from '@ngx-translate/core';

import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';

@Component({
  imports: [MgnpButton, TranslatePipe],
  templateUrl: './landing-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class LandingPageComponent {
  protected readonly _authService = inject(AuthService);
}
