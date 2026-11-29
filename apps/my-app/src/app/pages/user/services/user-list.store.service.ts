import MINIMAL_USER_RESPONSE_TABLE_FILTER_OPTION from '@my-app/core/constants/table-filter-option/minimal-user-response.table-filter-option';
import { AppValidationDialog } from '@my-app/shared/dialog/validation.dialog';

import { UserResponse } from '@/core/api/models/user';
import { AuthService } from '@/core/api/services/auth';
import { UserService } from '@/core/api/services/user';
import { showAppToast } from '@/shared/components/toast.component';
import { paginationContainer } from '@/shared/pagination-container';

import { APP_TRANSLATION_SERVICE } from '@mgremy/core';
import { NgpDialogManager } from 'ng-primitives/dialog';
import { NgpToastManager } from 'ng-primitives/toast';

import { computed, DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, switchMap } from 'rxjs';

@Injectable()
export class UserListStoreService {
  private readonly _authService = inject(AuthService);
  private readonly _userService = inject(UserService);
  private readonly _dialogManager = inject(NgpDialogManager);
  private readonly _toastManager = inject(NgpToastManager);
  private readonly _translationService = inject(APP_TRANSLATION_SERVICE);
  private readonly _destroyRef = inject(DestroyRef);

  public readonly userFilterOption = MINIMAL_USER_RESPONSE_TABLE_FILTER_OPTION;

  public readonly canDelete = computed(() => this._authService.isAdmin());

  public readonly usersResource = paginationContainer<UserResponse>({
    stream: ({ params }) =>
      this._userService.getUsers({
        pagination: params,
      }),
  });

  /** Asks for confirmation, then deletes the user. Errors are shown by the HTTP interceptor. */
  public deleteUser(id: string): void {
    AppValidationDialog.open(this._dialogManager, {
      title: this._translationService.instant('validation.user_delete.title'),
      description: this._translationService.instant('validation.user_delete.description', { id }),
      type: 'ok_cancel',
    })
      .pipe(
        filter((result) => result === 'ok'),
        switchMap(() => this._userService.deleteUserById(id)),
        takeUntilDestroyed(this._destroyRef)
      )
      .subscribe(() => {
        showAppToast(this._toastManager, {
          variant: 'success',
          title: this._translationService.instant('validation.user_delete.success'),
        });
        this.usersResource.resource.reload();
      });
  }
}
