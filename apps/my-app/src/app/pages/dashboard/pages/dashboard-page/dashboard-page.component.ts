import { MgnpButton } from '@mgremy/ng-primitives/button';

import { TranslatePipe } from '@ngx-translate/core';

import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MgnpButton, RouterLink, TranslatePipe],
  templateUrl: './dashboard-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DashboardPageComponent {}
