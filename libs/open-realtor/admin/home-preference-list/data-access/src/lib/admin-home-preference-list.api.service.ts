import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import { GetAdminHomePreferenceListRequest } from './admin-home-preference-list.request';
import { GetAdminHomePreferenceListResponseModel } from './admin-home-preference-list.response';

@Injectable({ providedIn: 'root' })
export class AdminHomePreferenceApiService {
  constructor(private http: HttpService) {}

  getList(
    model: GetAdminHomePreferenceListRequest
  ): Observable<CustomHttpResponse<GetAdminHomePreferenceListResponseModel[]>> {
    return this.http.get('/api/Admin/GetHomePreferenceList', model);
  }

   delete(model: { Id: number }): Observable<CustomHttpResponse> {
    return this.http.post('/api/Admin/DeleteHomePreference', model);
  }

}
