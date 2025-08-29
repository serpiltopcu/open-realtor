import { Injectable } from '@angular/core';
import { CustomHttpResponse } from '@open-realtor/shared/http-client';
import { Observable, of, Subject, takeUntil, tap } from 'rxjs';
import { AddRatingRequestModel } from './feedback.request';
import { FeedbackApiService } from './feedback.api.service';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  destroy$: Subject<boolean> = new Subject<boolean>();

  constructor(private feedbackApiService: FeedbackApiService) {}

  addRating(model: AddRatingRequestModel): Observable<CustomHttpResponse> {
    return this.feedbackApiService.addRating(model);
  }
}
