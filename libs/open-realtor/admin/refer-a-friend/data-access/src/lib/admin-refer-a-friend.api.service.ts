import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import { ReferAFriendResponseModel } from './admin-refer-a-friend.response';

@Injectable({ providedIn: 'root' })
export class AdminReferAFriendApiService {
  constructor(private http: HttpService) {}

  getReferAFriendList(): Observable<
    CustomHttpResponse<ReferAFriendResponseModel[]>
  > {
    return this.http.get('/api/Admin/GetReferAFriendList', null);
  }
}
