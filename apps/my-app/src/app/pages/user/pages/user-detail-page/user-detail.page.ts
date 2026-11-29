import { UserDetailStoreService } from '../../services/user-detail.store.service';
import { UserDetailComponent } from '@my-app/features/user/user-detail/user-detail.component';
import { AppError } from '@my-app/shared/components/error/error.component';

import { MgnpLoader } from '@mgremy/ng-primitives-extended/loader';

import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'app-user-detail-page',
  imports: [AppError, UserDetailComponent, MgnpLoader],
  templateUrl: './user-detail.page.html',
  providers: [UserDetailStoreService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class UserDetailPage {
  protected readonly _service = inject(UserDetailStoreService);

  /** Route parameter (withComponentInputBinding), or set by the user list dialog */
  public readonly id = input.required<string>();

  constructor() {
    effect(() => this._service.userId.set(this.id()));
  }
}
