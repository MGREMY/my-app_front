import { UserResponse } from '@/core/api/models/user';
import { AuthService } from '@/core/api/services/auth';
import { LocalizedDatePipe } from '@/shared/pipes/date.pipe';

import {
  MgnpAccordion,
  MgnpAccordionContent,
  MgnpAccordionItem,
  MgnpAccordionTrigger,
} from '@mgremy/ng-primitives/accordion';

import { TranslatePipe } from '@ngx-translate/core';

import { TitleCasePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'app-user-detail',
  imports: [
    MgnpAccordion,
    MgnpAccordionTrigger,
    MgnpAccordionItem,
    MgnpAccordionContent,
    LocalizedDatePipe,
    TranslatePipe,
    TitleCasePipe,
  ],
  templateUrl: './user-detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class UserDetailComponent {
  protected readonly _authService = inject(AuthService);

  public readonly user = input.required<UserResponse>();
  public readonly isCurrentUser = input<boolean>(false);
}
