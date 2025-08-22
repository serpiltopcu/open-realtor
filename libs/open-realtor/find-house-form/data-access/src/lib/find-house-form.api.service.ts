import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import { FindFormHouseRequest } from './find-house-form.request';

@Injectable({ providedIn: 'root' })
export class FindFormHouseApiService {
  constructor(private http: HttpService) {}

  addFindHouseForm(
    model: FindFormHouseRequest
  ): Observable<CustomHttpResponse> {
    return this.http.post<CustomHttpResponse, FindFormHouseRequest>(
      '/api/HomePreference/AddHomePreference',
      model
    );
  }
}
