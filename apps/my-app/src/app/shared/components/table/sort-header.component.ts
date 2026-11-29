import { PaginationContainer } from '@/shared/pagination-container';

import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowSmallDown, heroArrowSmallUp } from '@ng-icons/heroicons/outline';

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Sortable column header: cycles the sort of `property` (none -> ascending -> descending) on its `container`.
 *
 * @example
 * <th appSortHeader property="email" [container]="usersResource">{{ 'email' | translate }}</th>
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- must stay a <th> to keep a valid table structure
  selector: 'th[appSortHeader]',
  imports: [NgIcon],
  template: `
    <button
      type="button"
      class="flex w-full cursor-pointer flex-row items-center gap-1 text-left">
      <ng-content />
      @switch (direction()) {
        @case ('ascending') {
          <ng-icon
            name="heroArrowSmallUp"
            aria-hidden="true" />
        }
        @case ('descending') {
          <ng-icon
            name="heroArrowSmallDown"
            aria-hidden="true" />
        }
      }
    </button>
  `,
  providers: [provideIcons({ heroArrowSmallUp, heroArrowSmallDown })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    scope: 'col',
    class: 'hover:bg-ui-hover',
    '[attr.aria-sort]': 'direction() ?? "none"',
    '(click)': 'container().onSortChange(property())',
  },
})
export class AppSortHeader<T> {
  readonly property = input.required<keyof T>();
  readonly container = input.required<PaginationContainer<T>>();

  /** `isDescending` of the sort request: undefined = not sorted */
  protected readonly direction = computed(() => {
    const isDescending = this.container().sortRequest()[this.property()];

    if (isDescending === undefined) return undefined;

    return isDescending ? 'descending' : 'ascending';
  });
}
