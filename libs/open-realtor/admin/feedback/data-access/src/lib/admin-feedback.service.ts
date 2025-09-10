import { CustomHttpResponse } from '@open-realtor/shared/http-client';
import { Injectable } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { GetFeedbackResponseModel } from './admin-feedback.response';
import { AdminFeedbackApiService } from './admin-feedback.api.service';

@Injectable({ providedIn: 'root' })
export class AdminFeedbackService {
  destroy$: Subject<boolean> = new Subject<boolean>();

  constructor(private api: AdminFeedbackApiService) {}

  getFeedbackList(): Observable<
    CustomHttpResponse<GetFeedbackResponseModel[]>
  > {
    return this.api.getFeedbackList().pipe(takeUntil(this.destroy$));
  }
}
