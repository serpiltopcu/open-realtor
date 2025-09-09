import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  HttpService,
} from '@open-realtor/shared/http-client';
import { Observable } from 'rxjs';
import {
  GetOfferListResponseModel,
  GetPdfResponseModel,
} from './admin-offers.response';
import {
  GetAdminOfferListRequest,
  SendOfferMailRequest,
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

  getDocumentListByOfferId(model: { userId: number, offerId: number }):Observable<CustomHttpResponse<GetOfferListResponseModel[]>> {
    return this.http.get<CustomHttpResponse<GetOfferListResponseModel[]>>(
      '/api/Admin/GetDocumentListByOfferId',
      model
    );
  }
}
