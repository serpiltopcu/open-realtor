import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import { GetDashboardStatsResponseModel } from './dashboard.response';
import { GetDashboardStatsRequest } from './dashboard.request';

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  constructor(private http: HttpService) {}

  getDashboardStats(
    model: GetDashboardStatsRequest
  ): Observable<CustomHttpResponse<GetDashboardStatsResponseModel>> {
    return this.http.get('/api/Admin/GetDashboardStats', model);
  }
}
