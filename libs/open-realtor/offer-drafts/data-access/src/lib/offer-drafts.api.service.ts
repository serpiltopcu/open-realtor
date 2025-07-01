
import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";
import { GetOfferDraftResponseModel } from "./offer-drafts.response";

@Injectable({ providedIn: 'root' })
export class OfferDraftApiService {
    constructor(
        private http: HttpService
    ) {}

   getList(): Observable<CustomHttpResponse<GetOfferDraftResponseModel[]>> {
    return this.http.get('/api/HomePreference/GetList');
  }
}