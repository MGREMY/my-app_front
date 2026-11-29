import { AppError } from '../error/error.component';
import { AppPagination } from '../pagination/pagination.component';

import {
  FilterRequest,
  FilterRequestLogic,
  FilterRequestOperator,
  PaginationResponse,
} from '@/core/api/models/pagination';
import { PossibleFilter } from '@/core/models/possible-filter';
import { TableFilterOption } from '@/core/models/table-filter-option';
import { ArrayFilterPipe } from '@/shared/pipes/array-filter.pipe';
import { EnumKeyValuePairPipe } from '@/shared/pipes/enum-key-value-pair.pipe';
import { uniqueId } from '@/shared/unique-id';

import { MgnpLoader } from '@mgremy/ng-primitives-extended/loader';
import {
  MgnpTable,
  MgnpTableBody,
  MgnpTableFooter,
  MgnpTableHeader,
} from '@mgremy/ng-primitives-extended/table';
import { MgnpButton } from '@mgremy/ng-primitives/button';
import {
  MgnpCombobox,
  MgnpComboboxButton,
  MgnpComboboxDropdown,
  MgnpComboboxOption,
} from '@mgremy/ng-primitives/combobox';
import { MgnpInput } from '@mgremy/ng-primitives/input';
import { MgnpMenu, MgnpMenuItem, MgnpMenuTrigger } from '@mgremy/ng-primitives/menu';
import { MgnpTooltip, MgnpTooltipArrow, MgnpTooltipTrigger } from '@mgremy/ng-primitives/tooltip';
import { NgpComboboxPortal } from 'ng-primitives/combobox';

import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowPath, heroChevronDown, heroFunnel, heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';

import { NgClass, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  model,
  ResourceRef,
  signal,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

interface TableFilterRequest<T> extends FilterRequest<T> {
  tableFilterRequestId: string;
  filters: TableFilterRequest<T>[];
}

function mapFilterToTableFilter<T>(
  filters: FilterRequest<T>[] | undefined
): TableFilterRequest<T>[] {
  if (filters === undefined) return [];

  return filters.map((x) => ({
    ...x,
    filters: mapFilterToTableFilter(x.filters),
    tableFilterRequestId: uniqueId('tableFilterId'),
  }));
}

function mapTableFilterToFilter<T>(
  filters: TableFilterRequest<T>[] | undefined
): FilterRequest<T>[] {
  if (filters === undefined) return [];

  return filters.map((x) => ({
    propertyName: x.propertyName,
    value: x.value.toString(),
    filterLogic: x.filterLogic,
    filterOperator: x.filterOperator,
    filters: mapTableFilterToFilter(x.filters),
  }));
}

function removeFilterRecursive<T>(
  filterToRemove: TableFilterRequest<T>,
  filters: TableFilterRequest<T>[] | undefined
): TableFilterRequest<T>[] {
  if (filters === undefined) return [];

  return filters
    .filter((x) => x.tableFilterRequestId !== filterToRemove.tableFilterRequestId)
    .map((x) => ({
      ...x,
      filters: removeFilterRecursive(filterToRemove, x.filters),
    }));
}

function addChildFilterRecursive<T>(
  parentId: string,
  newFilter: TableFilterRequest<T>,
  filters: TableFilterRequest<T>[]
): TableFilterRequest<T>[] {
  return filters.map((x) =>
    x.tableFilterRequestId === parentId
      ? { ...x, filters: [...x.filters, newFilter] }
      : { ...x, filters: addChildFilterRecursive(parentId, newFilter, x.filters) }
  );
}

@Component({
  selector: 'app-table',
  imports: [
    AppError,
    MgnpLoader,
    MgnpTable,
    MgnpButton,
    MgnpMenu,
    MgnpMenuTrigger,
    MgnpMenuItem,
    MgnpTooltip,
    MgnpTooltipTrigger,
    MgnpTooltipArrow,
    MgnpCombobox,
    MgnpComboboxDropdown,
    MgnpComboboxOption,
    MgnpComboboxButton,
    MgnpInput,
    NgpComboboxPortal,
    NgIcon,
    AppPagination,
    TranslatePipe,
    NgTemplateOutlet,
    FormsModule,
    NgClass,
    ArrayFilterPipe,
    EnumKeyValuePairPipe,
  ],
  standalone: true,
  templateUrl: './table.component.html',
  providers: [provideIcons({ heroArrowPath, heroChevronDown, heroTrash, heroFunnel })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AppTable<T> {
  protected readonly pageSizes = [5, 15, 25, 50, 100];
  protected readonly filterRequestLogic = FilterRequestLogic;
  protected readonly possibleFilterCallback: (
    propertyName: keyof T
  ) => (x: PossibleFilter<T>) => boolean = (propertyName) => (x) => x.property === propertyName;
  protected readonly filterRequestOperator = FilterRequestOperator;

  protected readonly _areFilterSync = signal<boolean>(true);
  protected readonly _filters = linkedSignal<TableFilterRequest<T>[]>(() =>
    mapFilterToTableFilter(this.filters())
  );

  readonly resourceRef = input.required<ResourceRef<PaginationResponse<T> | undefined>>();
  readonly header = input.required<TemplateRef<MgnpTableHeader>>();
  readonly body = input.required<TemplateRef<MgnpTableBody>>();

  readonly pageNumber = model.required<number>();
  readonly pageSize = model.required<number>();

  readonly filters = model<FilterRequest<T>[]>([]);

  readonly filterOption = input<TableFilterOption<T> | undefined>();
  readonly footer = input<TemplateRef<MgnpTableFooter>>();

  /**
   * Adds a filter at the root level, or as a sub-filter of `parent`.
   *
   * The tree is updated immutably; the inputs (ngModel / comboboxes) edit the draft filters in place, which is fine as
   * they are only sent on "apply" (`applyFilters`).
   */
  protected addFilter(parent?: TableFilterRequest<T> | undefined): void {
    const filterOption = this.filterOption();
    const newFilter: TableFilterRequest<T> = {
      tableFilterRequestId: uniqueId('tableFilterId'),
      propertyName: filterOption?.defaultFilterProperty ?? ('' as keyof T),
      value: filterOption?.defaultFilterValue ?? '',
      filterLogic: FilterRequestLogic.And,
      filterOperator:
        filterOption?.possibleFilters.find((x) => x.property === filterOption.defaultFilterProperty)
          ?.operators[0] ?? FilterRequestOperator.Equal,
      filters: [],
    };

    this._filters.update((filters) =>
      parent === undefined
        ? [...filters, newFilter]
        : addChildFilterRecursive(parent.tableFilterRequestId, newFilter, filters)
    );

    this._areFilterSync.set(false);
  }

  protected removeFilter(filterToRemove: TableFilterRequest<T>): void {
    const currentFilters = this._filters();

    this._filters.set([...removeFilterRecursive(filterToRemove, currentFilters)]);
    this._areFilterSync.set(this.filters().length === 0 && this._filters().length === 0);
  }

  protected applyFilters(): void {
    const filters = this._filters();

    this.filters.set(mapTableFilterToFilter([...filters]));
    this._areFilterSync.set(true);
  }
}
