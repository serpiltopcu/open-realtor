import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";
import { AddDraftRequestModel, AddPhoneVerificationRequestModel, AddRatingRequestModel, OfferRequestModel } from "./form.request";
import { CheckHasOfferPreparationResponse, GetDraftDetailResponseModel } from "./form.response";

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

  addDraft(model: AddDraftRequestModel): Observable<CustomHttpResponse<string>> {
    return this.http.post<
      CustomHttpResponse<string>,
      AddDraftRequestModel>('/api/Offer/AddOffer', model);
  }

  getDraft(model: { Id: string }): Observable<CustomHttpResponse<GetDraftDetailResponseModel>> {
    return this.http.get<
      CustomHttpResponse<GetDraftDetailResponseModel>>('/api/Offer/GetDetail', model);
  }

  addPreparation(): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse,
      null>('/api/Offer/AddPreparation');
  }

  checkHasOfferPreparation(): Observable<CustomHttpResponse<CheckHasOfferPreparationResponse>> {
    return this.http.get<CustomHttpResponse<CheckHasOfferPreparationResponse>>('/api/Offer/CheckHasOfferPreparation');
  }

  addPhoneVerification(model: AddPhoneVerificationRequestModel): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse,
      AddPhoneVerificationRequestModel>('/api/User/AddPhoneVerification', model);
  }

  checkPhoneVerification(): Observable<CustomHttpResponse<boolean>> {
    return this.http.get<
      CustomHttpResponse<boolean>>('/api/User/CheckPhoneVerification');
  }

  addRating(model: AddRatingRequestModel): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse,
      AddRatingRequestModel>('/api/Offer/AddRating', model);
  }

  checkFirstOffer(): Observable<CustomHttpResponse<boolean>> {
    return this.http.get<
      CustomHttpResponse<boolean>>('/api/Offer/CheckFirstOffer', null);
  }

}