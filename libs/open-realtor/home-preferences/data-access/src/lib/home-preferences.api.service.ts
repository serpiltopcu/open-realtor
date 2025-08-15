import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import {
  GetHomePreferenceListRequest,
  UpdateHomePreferenceRequest,
} from './home-preferences.request';
import { GetHomePreferenceDataResponseModel } from './home-preferences.response';

@Injectable({ providedIn: 'root' })
export class HomePreferenceApiService {
  constructor(private http: HttpService) {}

  getList(
    model: GetHomePreferenceListRequest
  ): Observable<CustomHttpResponse<GetHomePreferenceListRequest[]>> {
    return this.http.get('/api/HomePreference/GetList', model);
  }

  getDetail(model: { Id: string }) {
    return this.http.get<
      CustomHttpResponse<GetHomePreferenceDataResponseModel>
    >('/api/HomePreference/GetDetail', model);
  }

  delete(model: { Id: string }): Observable<CustomHttpResponse> {
    return this.http.post('/api/HomePreference/Delete', model);
  }

  updateHomePreference(
    model: UpdateHomePreferenceRequest
  ): Observable<CustomHttpResponse> {
    return this.http.post<CustomHttpResponse, UpdateHomePreferenceRequest>(
      '/api/HomePreference/UpdateHomePreference',
      model
    );
  }
}
