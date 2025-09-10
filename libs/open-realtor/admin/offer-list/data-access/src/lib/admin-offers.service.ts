import { CustomHttpResponse } from '@open-realtor/shared/http-client';
import { Injectable } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { AdminOffersApiService } from './admin-offers.api.service';
import {
  GetOfferDetailResponseModel,
  GetOfferDocumentListResponseModel,
  GetOfferListResponseModel,
  GetPdfResponseModel,
} from './admin-offers.response';
import {
  GetAdminOfferListRequest,
  SendOfferMailRequest,
  UpdateOfferRequest,
  UpdateOfferStatusRequest,
} from './admin-offers.request';

@Injectable({ providedIn: 'root' })
export class AdminOffersService {
  destroy$: Subject<boolean> = new Subject<boolean>();

  constructor(private adminOffersApiService: AdminOffersApiService) {}

  getOfferList(
    model: GetAdminOfferListRequest
  ): Observable<CustomHttpResponse<GetOfferListResponseModel[]>> {
    return this.adminOffersApiService
      .getOfferList(model)
      .pipe(takeUntil(this.destroy$));
  }

  delete(model: { Id: string }): Observable<CustomHttpResponse> {
    return this.adminOffersApiService
      .delete(model)
      .pipe(takeUntil(this.destroy$));
  }

  updateStatus(
    model: UpdateOfferStatusRequest
  ): Observable<CustomHttpResponse> {
    return this.adminOffersApiService
      .updateStatus(model)
      .pipe(takeUntil(this.destroy$));
  }

  sendOfferEmail(model: SendOfferMailRequest): Observable<CustomHttpResponse> {
    return this.adminOffersApiService
      .sendOfferEmail(model)
      .pipe(takeUntil(this.destroy$));
  }

  getPdfData(model: {
    OfferId: number;
  }): Observable<CustomHttpResponse<GetPdfResponseModel>> {
    return this.adminOffersApiService
      .getPdfData(model)
      .pipe(takeUntil(this.destroy$));
  }

  getDocumentListByOfferId(model: {
    userId: number;
    offerId: number;
  }): Observable<CustomHttpResponse<GetOfferDocumentListResponseModel[]>> {
    return this.adminOffersApiService
      .getDocumentListByOfferId(model)
      .pipe(takeUntil(this.destroy$));
  }

  getDetail(model: {
    Id: string;
  }): Observable<CustomHttpResponse<GetOfferDetailResponseModel>> {
    return this.adminOffersApiService
      .getDetail(model)
      .pipe(takeUntil(this.destroy$));
  }

  updateOffer(model: UpdateOfferRequest): Observable<CustomHttpResponse> {
    return this.adminOffersApiService
      .updateOffer(model)
      .pipe(takeUntil(this.destroy$));
  }
}
