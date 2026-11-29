import { UserListStoreService } from '../../services/user-list.store.service';
import { UserDetailPage } from '../user-detail-page/user-detail.page';
import { AppSortHeader } from '@my-app/shared/components/table/sort-header.component';
import { AppTable } from '@my-app/shared/components/table/table.component';

import { LocalizedDatePipe } from '@/shared/pipes/date.pipe';

import { MgnpTableBody, MgnpTableHeader } from '@mgremy/ng-primitives-extended/table';
import { MgnpButton } from '@mgremy/ng-primitives/button';
import { MgnpDialog, MgnpDialogOverlay } from '@mgremy/ng-primitives/dialog';
import { MgnpMenu, MgnpMenuItem, MgnpMenuTrigger } from '@mgremy/ng-primitives/menu';
import { MgnpTooltip, MgnpTooltipArrow, MgnpTooltipTrigger } from '@mgremy/ng-primitives/tooltip';
import { NgpDialogContext, NgpDialogManager } from 'ng-primitives/dialog';

import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroEllipsisVertical, heroEye, heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';

import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  TemplateRef,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  imports: [
    AppTable,
    AppSortHeader,
    UserDetailPage,
    MgnpButton,
    MgnpMenu,
    MgnpMenuTrigger,
    MgnpMenuItem,
    MgnpTableHeader,
    MgnpTableBody,
    MgnpTooltip,
    MgnpTooltipTrigger,
    MgnpTooltipArrow,
    MgnpDialog,
    MgnpDialogOverlay,
    NgIcon,
    TranslatePipe,
    LocalizedDatePipe,
  ],
  templateUrl: './user-list.page.html',
  providers: [
    UserListStoreService,
    provideIcons({
      heroEllipsisVertical,
      heroTrash,
      heroEye,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class UserListPage {
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  protected readonly _service = inject(UserListStoreService);
  protected readonly _ngpDialogManager = inject(NgpDialogManager);

  protected readonly _userDetailDialog =
    viewChild<TemplateRef<NgpDialogContext<unknown, unknown>>>('userDetailDialog');

  /** Query parameters, resolved with their defaults by `paramResolver` (see user.routes.ts) */
  public readonly pageNumber = input.required<number>();
  public readonly pageSize = input.required<number>();

  constructor() {
    const usersResource = this._service.usersResource;

    // URL -> store
    effect(() => {
      usersResource.pageNumber.set(this.pageNumber());
      usersResource.pageSize.set(this.pageSize());
    });

    // Store -> URL: the current page stays in the address bar (reload, shared link)
    effect(() => {
      const pageNumber = usersResource.pageNumber();
      const pageSize = usersResource.pageSize();

      if (pageNumber <= 0 || pageSize <= 0) return;

      untracked(() =>
        this._router.navigate([], {
          relativeTo: this._route,
          queryParams: { pageNumber, pageSize },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        })
      );
    });
  }

  openUserDetail(id: string): void {
    const userDetailDialog = this._userDetailDialog();

    if (userDetailDialog) {
      this._ngpDialogManager.open(userDetailDialog, { data: { id } });
    }
  }
}
