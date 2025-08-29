import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import { AddRatingRequestModel } from './feedback.request';

@Injectable({ providedIn: 'root' })
export class FeedbackApiService {
  constructor(private http: HttpService) {}

  addRating(model: AddRatingRequestModel): Observable<CustomHttpResponse> {
    return this.http.post<CustomHttpResponse, AddRatingRequestModel>(
      '/api/Offer/AddRating',
      model
    );
  }
}
