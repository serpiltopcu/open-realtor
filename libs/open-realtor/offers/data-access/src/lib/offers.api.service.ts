import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import {
  AddPdfDocumentRequestModel,
  GetOfferListRequest,
  UpdateOfferRequest,
} from './offers.request';
import { Observable } from 'rxjs';
import {
  GetOfferDetailResponseModel,
  GetOfferDocumentListResponseModel,
  GetOfferListResponseModel,
  GetPdfDocumentResponseModel,
} from './offers.response';

@Injectable({ providedIn: 'root' })
export class OffersApiService {
  constructor(private http: HttpService) {}

  getList(
    model: GetOfferListRequest
  ): Observable<CustomHttpResponse<GetOfferListResponseModel[]>> {
    return this.http.get('/api/Offer/GetList', model);
  }

  getDetail(model: { Id: string }) {
    return this.http.get<CustomHttpResponse<GetOfferDetailResponseModel>>(
      '/api/Offer/GetDetail',
      model
    );
  }

  delete(model: { Id: string }): Observable<CustomHttpResponse> {
    return this.http.post('/api/Offer/Delete', model);
  }

  updateOffer(model: UpdateOfferRequest): Observable<CustomHttpResponse> {
    return this.http.post<CustomHttpResponse, UpdateOfferRequest>(
      '/api/Offer/UpdateOffer',
      model
    );
  }

  getPdfDocumentByOfferId(model: { OfferId: string }) {
    return this.http.get<CustomHttpResponse<GetPdfDocumentResponseModel>>(
      '/api/Offer/GetPdfDocumentByOfferId',
      model
    );
  }

  getDocumentListByOfferId(model: { OfferId: string }) {
    return this.http.get<CustomHttpResponse<GetOfferDocumentListResponseModel[]>>(
      '/api/Offer/GetDocumentListByOfferId',
      model
    );
  }

  addCoBuyerPdfDocument(
    model: AddPdfDocumentRequestModel
  ): Observable<CustomHttpResponse> {
    return this.http.post('/api/Offer/AddCoBuyerPdfDocument', model);
  }
}
