import { Injectable } from '@angular/core';
import { CustomHttpResponse } from '@open-realtor/shared/http-client';
import { Observable, of, Subject, takeUntil, tap } from 'rxjs';
import {
  AddDraftRequestModel,
  AddPhoneVerificationRequestModel,
  AddRatingRequestModel,
  OfferRequestModel,
  UploadOfferDocumentRequestModel,
} from './form.request';
import { FormApiService } from './form.api.service';
import {
  CheckHasOfferPreparationResponse,
  GetDraftDetailResponseModel,
} from './form.response';

@Injectable({ providedIn: 'root' })
export class FormService {
  destroy$: Subject<boolean> = new Subject<boolean>();

  constructor(private formApiService: FormApiService) {}

  addForm(model: OfferRequestModel): Observable<CustomHttpResponse> {
    return this.formApiService.addForm(model).pipe(takeUntil(this.destroy$));
  }

  getDraft(
    draftId: string
  ): Observable<CustomHttpResponse<GetDraftDetailResponseModel>> {
    if (draftId == null)
      return new Observable<CustomHttpResponse<GetDraftDetailResponseModel>>();

    let model: { Id: string } = { Id: draftId };

    return this.formApiService.getDraft(model).pipe(takeUntil(this.destroy$));
  }

  addDraft(
    model: AddDraftRequestModel
  ): Observable<CustomHttpResponse<string>> {
    return this.formApiService.addDraft(model).pipe(takeUntil(this.destroy$));
  }

  checkHasOfferPreparation(): Observable<
    CustomHttpResponse<CheckHasOfferPreparationResponse>
  > {
    return this.formApiService
      .checkHasOfferPreparation()
      .pipe(takeUntil(this.destroy$));
  }

  addPreparation(): Observable<CustomHttpResponse> {
    return this.formApiService.addPreparation().pipe(takeUntil(this.destroy$));
  }

  addPhoneVerification(
    model: AddPhoneVerificationRequestModel
  ): Observable<CustomHttpResponse> {
    return this.formApiService
      .addPhoneVerification(model)
      .pipe(takeUntil(this.destroy$));
  }

  checkPhoneVerification(): Observable<CustomHttpResponse<boolean>> {
    return this.formApiService
      .checkPhoneVerification()
      .pipe(takeUntil(this.destroy$));
  }

  addRating(model: AddRatingRequestModel): Observable<CustomHttpResponse> {
    return this.formApiService.addRating(model).pipe(takeUntil(this.destroy$));
  }

  checkFirstOffer(): Observable<CustomHttpResponse<boolean>> {
    return this.formApiService.checkFirstOffer().pipe(takeUntil(this.destroy$));
  }

  uploadOfferDocument(
    model: UploadOfferDocumentRequestModel
  ): Observable<CustomHttpResponse> {
    return this.formApiService
      .uploadOfferDocument(model)
      .pipe(takeUntil(this.destroy$));
  }
}
