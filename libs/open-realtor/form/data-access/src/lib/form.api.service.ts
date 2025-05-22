import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";
import { OfferRequestModel } from "./form.request";

@Injectable({ providedIn: 'root' })
export class FormApiService {
  constructor(
    private http: HttpService
  ) { }


  addForm(model: OfferRequestModel): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse,
      OfferRequestModel>('/api/Offer/AddOffer', model);
  }

}
