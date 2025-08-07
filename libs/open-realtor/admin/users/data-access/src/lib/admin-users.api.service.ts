import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  CustomTotalCountHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import { GetUserListResponse } from './admin-users.response';
import { GetUserListRequestModel } from './admin-users.request';

@Injectable({ providedIn: 'root' })
export class AdminUsersApiService {
  constructor(private http: HttpService) {}

  getList(
    model: GetUserListRequestModel
  ): Observable<CustomTotalCountHttpResponse<GetUserListResponse[]>> {
    return this.http.get('/api/Admin/GetUserList', model);
  }


}
