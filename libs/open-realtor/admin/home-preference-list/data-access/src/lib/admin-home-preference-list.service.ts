import { Injectable } from '@angular/core';
import { CustomHttpResponse } from '@open-realtor/shared/http-client';
import { Observable, Subject, takeUntil } from 'rxjs';
import { GetAdminHomePreferenceListResponseModel } from './admin-home-preference-list.response';
import { GetAdminHomePreferenceListRequest } from './admin-home-preference-list.request';
import { AdminHomePreferenceApiService } from './admin-home-preference-list.api.service';

@Injectable({ providedIn: 'root' })
export class AdminHomePreferenceService {
  destroy$: Subject<boolean> = new Subject<boolean>();

  constructor(
    private homePreferenceApiService: AdminHomePreferenceApiService
  ) {}

  getList(
    model: GetAdminHomePreferenceListRequest
  ): Observable<CustomHttpResponse<GetAdminHomePreferenceListResponseModel[]>> {
    return this.homePreferenceApiService
      .getList(model)
      .pipe(takeUntil(this.destroy$));
  }

  delete(model: { Id: number }): Observable<CustomHttpResponse> {
    return this.homePreferenceApiService
      .delete(model)
      .pipe(takeUntil(this.destroy$));
  }

}
