import { PaginationRequest, PaginationResponse, ZPaginationResponse } from '../models/pagination';
import {
  MinimalUserResponse,
  UserResponse,
  ZMinimalUserResponse,
  ZUserResponse,
} from '../models/user';
import { zParse } from '../zod';

import { APP_CONFIG_SERVICE } from '@mgremy/core';

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly _http = inject(HttpClient);
  private readonly _prefix = `${inject(APP_CONFIG_SERVICE).apiUrl}/users`;

  getUsers(request: {
    pagination: PaginationRequest<MinimalUserResponse>;
  }): Observable<PaginationResponse<MinimalUserResponse>> {
    return this._http
      .request('QUERY', `${this._prefix}`, { body: request.pagination })
      .pipe(zParse(ZPaginationResponse(ZMinimalUserResponse)));
  }

  getUserById(id: string): Observable<UserResponse> {
    return this._http.get(`${this._prefix}/${id}`).pipe(zParse(ZUserResponse));
  }

  deleteUserById(id: string): Observable<unknown> {
    return this._http.delete(`${this._prefix}/${id}`);
  }
}
