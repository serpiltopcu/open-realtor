import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { GetOfferListRequest } from "./offers.request";
import { Observable } from "rxjs";



@Injectable({ providedIn: 'root' })
export class OffersApiService {
  constructor(
    private http: HttpService
  ) { }

  getList(model: GetOfferListRequest): Observable<CustomHttpResponse<GetOfferListRequest[]>> {
    return this.http.get('/api/Offer/GetList', model);
  }
}
