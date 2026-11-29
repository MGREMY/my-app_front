import { UserDetailPage } from './pages/user-detail-page/user-detail.page';
import { UserListPage } from './pages/user-list-page/user-list.page';

import { paramResolver } from '@/shared/resolvers/param.resolver';

import { Routes } from '@angular/router';

export default [
  {
    path: '',
    component: UserListPage,
    // Query params bound to the page inputs: re-resolved when only the query params change (back/forward)
    runGuardsAndResolvers: 'paramsOrQueryParamsChange',
    resolve: {
      ...paramResolver('pageNumber', 1),
      ...paramResolver('pageSize', 15),
    },
  },
  {
    path: ':id',
    component: UserDetailPage,
  },
] as Routes;
