import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { DeleteOfferRequest, GetOfferListRequest } from "./offers.request";
import { Observable } from "rxjs";
import { GetOfferDetailResponseModel } from "./offers.response";



@Injectable({ providedIn: 'root' })
export class OffersApiService {
  constructor(
    private http: HttpService
  ) { }

  getList(model: GetOfferListRequest): Observable<CustomHttpResponse<GetOfferListRequest[]>> {
    return this.http.get('/api/Offer/GetList', model);
  }

   getDetail(model: { Id: string }) {
    return this.http.get<CustomHttpResponse<GetOfferDetailResponseModel>>(
      '/api/Offer/GetDetail',
      model
    );
  }

  deleteOffer(model: DeleteOfferRequest): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse,
      DeleteOfferRequest>('/api/ContactUs/DeleteOffer', model);
  }
}