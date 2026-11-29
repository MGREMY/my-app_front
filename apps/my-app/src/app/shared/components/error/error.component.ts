import { HttpNoNetworkConnectionError } from '@my-app/core/interceptors/bad-request.interceptor';

import { TranslatePipe } from '@ngx-translate/core';

import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { ZodError } from 'zod';

/** Shows a user-friendly message for an error (resource error...), the technical details being folded */
@Component({
  selector: 'app-error',
  imports: [TranslatePipe],
  templateUrl: './error.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AppError {
  public readonly error = input.required<Error>();

  protected readonly messageKey = computed(() => {
    const error = this.error();

    if (error instanceof HttpNoNetworkConnectionError) return 'misc.error.no_connection';
    if (error instanceof ZodError) return 'misc.error.invalid_response';

    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 403:
          return 'misc.error.forbidden';
        case 404:
          return 'misc.error.not_found';
        case 502:
          return 'misc.error.service_unavailable';
      }
    }

    return 'misc.error.error';
  });
}
