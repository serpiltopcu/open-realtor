import {
  CustomHttpResponse,
  CustomTotalCountHttpResponse,
} from '@open-realtor/shared/http-client';
import { Injectable } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { AdminUsersApiService } from './admin-users.api.service';
import { GetUserListResponse } from './admin-users.response';
import {
  GetUserListRequestModel,
  SendSpecialMailReuqestModel,
} from './admin-users.request';

@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  destroy$: Subject<boolean> = new Subject<boolean>();

  constructor(private adminUsersApiService: AdminUsersApiService) {}

  getList(
    model: GetUserListRequestModel
  ): Observable<CustomTotalCountHttpResponse<GetUserListResponse[]>> {
    return this.adminUsersApiService
      .getList(model)
      .pipe(takeUntil(this.destroy$));
  }

  sendSpecialEmail(
    model: SendSpecialMailReuqestModel
  ): Observable<CustomHttpResponse> {
    return this.adminUsersApiService
      .sendSpecialEmail(model)
      .pipe(takeUntil(this.destroy$));
  }
}
