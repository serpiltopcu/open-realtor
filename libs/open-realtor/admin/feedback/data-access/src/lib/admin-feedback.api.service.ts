import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import { GetFeedbackResponseModel } from './admin-feedback.response';

@Injectable({ providedIn: 'root' })
export class AdminFeedbackApiService {
  constructor(private http: HttpService) {}

  getFeedbackList(): Observable<
    CustomHttpResponse<GetFeedbackResponseModel[]>
  > {
    return this.http.get('/api/Admin/GetFeedBackList', null);
  }
}
