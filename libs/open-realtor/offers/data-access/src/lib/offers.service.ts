import { Injectable } from '@angular/core';
import { CustomHttpResponse } from '@open-realtor/shared/http-client';
import { Observable, Subject, takeUntil } from 'rxjs';
import { OffersApiService } from './offers.api.service';
import {
  AddPdfDocumentRequestModel,
  GetOfferListRequest,
  UpdateOfferRequest,
  UploadOfferDocumentRequestModel,
} from './offers.request';
import {
  GetOfferDetailResponseModel,
  GetOfferDocumentListResponseModel,
  GetOfferListResponseModel,
  GetPdfDocumentResponseModel,
} from './offers.response';

@Injectable({ providedIn: 'root' })
export class OffersService {
  destroy$: Subject<boolean> = new Subject<boolean>();

  constructor(private offersApiService: OffersApiService) {}

  getList(
    model: GetOfferListRequest
  ): Observable<CustomHttpResponse<GetOfferListResponseModel[]>> {
    return this.offersApiService.getList(model).pipe(takeUntil(this.destroy$));
  }

  getDetail(model: {
    Id: string;
  }): Observable<CustomHttpResponse<GetOfferDetailResponseModel>> {
    return this.offersApiService
      .getDetail(model)
      .pipe(takeUntil(this.destroy$));
  }

  delete(model: { Id: string }): Observable<CustomHttpResponse> {
    return this.offersApiService.delete(model).pipe(takeUntil(this.destroy$));
  }

  updateOffer(model: UpdateOfferRequest): Observable<CustomHttpResponse> {
    return this.offersApiService
      .updateOffer(model)
      .pipe(takeUntil(this.destroy$));
  }

  getPdfDocumentByOfferId(model: {
    OfferId: string;
  }): Observable<CustomHttpResponse<GetPdfDocumentResponseModel>> {
    return this.offersApiService
      .getPdfDocumentByOfferId(model)
      .pipe(takeUntil(this.destroy$));
  }

  getDocumentListByOfferId(model: {
    OfferId: string;
  }): Observable<CustomHttpResponse<GetOfferDocumentListResponseModel[]>> {
    return this.offersApiService
      .getDocumentListByOfferId(model)
      .pipe(takeUntil(this.destroy$));
  }

  addOfferPdfDocument(
    model: AddPdfDocumentRequestModel
  ): Observable<CustomHttpResponse> {
    return this.offersApiService
      .addOfferPdfDocument(model)
      .pipe(takeUntil(this.destroy$));
  }

  uploadOfferDocument(
    model: UploadOfferDocumentRequestModel
  ): Observable<CustomHttpResponse> {
    return this.offersApiService
      .uploadOfferDocument(model)
      .pipe(takeUntil(this.destroy$));
  }
}
