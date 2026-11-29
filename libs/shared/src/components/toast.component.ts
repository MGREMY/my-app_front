import { MgnpToast } from '@mgremy/ng-primitives/toast';
import { injectToastContext, NgpToastManager } from 'ng-primitives/toast';

import { ChangeDetectionStrategy, Component } from '@angular/core';

export type AppToastContext = {
  title: string;
  variant?: 'error' | 'success' | undefined;
  description?: string | undefined;
  errors?: { field: string; message: string }[] | undefined;
};

/** Toast shown through `showAppToast`, with an optional list of field errors (API validation errors) */
@Component({
  template: `
    @let ctx = context;
    @let textClass = ctx.variant === 'success' ? 'text-success' : 'text-danger';

    <div
      class="flex flex-col gap-1"
      [attr.role]="ctx.variant === 'success' ? 'status' : 'alert'">
      <p
        class="text-lg font-semibold transition-colors"
        [class]="textClass">
        {{ ctx.title }}
      </p>
      @if (ctx.description) {
        <p
          class="transition-colors"
          [class]="textClass">
          {{ ctx.description }}
        </p>
      }
      @if (ctx.errors?.length) {
        <ul>
          @for (error of ctx.errors; track $index) {
            <li
              class="ml-2"
              [class]="textClass">
              <span class="font-semibold">{{ error.field }}</span> : {{ error.message }}
            </li>
          }
        </ul>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    mgnpToast: '',
    'data-mgnp-component': 'mgnp-toast',
  },
  hostDirectives: [MgnpToast],
})
export class AppToast {
  protected readonly context = injectToastContext<AppToastContext>();
}

export function showAppToast(toastManager: NgpToastManager, context: AppToastContext): void {
  toastManager.show(AppToast, { context: { variant: 'error', ...context } });
}
