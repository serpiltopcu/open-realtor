import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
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
export class AdminOffersApiService {
  constructor(private http: HttpService) {}

  getOfferList(
    model: GetAdminOfferListRequest
  ): Observable<CustomHttpResponse<GetOfferListResponseModel[]>> {
    return this.http.get('/api/Admin/GetOfferList', model);
  }

  delete(model: { Id: string }): Observable<CustomHttpResponse> {
    return this.http.post('/api/Admin/OfferDelete', model);
  }

  updateOffer(model: UpdateOfferRequest): Observable<CustomHttpResponse> {
    return this.http.post<CustomHttpResponse, UpdateOfferRequest>(
      '/api/Offer/UpdateOffer',
      model
    );
  }

  updateStatus(
    model: UpdateOfferStatusRequest
  ): Observable<CustomHttpResponse> {
    return this.http.post('/api/Admin/UpdateOFferStatus', model);
  }

  sendOfferEmail(model: SendOfferMailRequest): Observable<CustomHttpResponse> {
    return this.http.post('/api/Admin/SendOfferEmail', model);
  }

  getPdfData(model: { OfferId: number }) {
    return this.http.get<CustomHttpResponse<GetPdfResponseModel>>(
      '/api/Admin/GetPdfData',
      model
    );
  }

  getDocumentListByOfferId(model: {
    userId: number;
    offerId: number;
  }): Observable<CustomHttpResponse<GetOfferDocumentListResponseModel[]>> {
    return this.http.get<
      CustomHttpResponse<GetOfferDocumentListResponseModel[]>
    >('/api/Admin/GetDocumentListByOfferId', model);
  }

  getDetail(model: { Id: string }) {
    return this.http.get<CustomHttpResponse<GetOfferDetailResponseModel>>(
      '/api/Offer/GetDetail',
      model
    );
  }
}
