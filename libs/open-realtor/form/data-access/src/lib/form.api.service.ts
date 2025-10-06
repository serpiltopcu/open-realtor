import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { filter, map, Observable } from "rxjs";
import { AddDraftRequestModel, AddPhoneVerificationRequestModel, AddRatingRequestModel, OfferRequestModel, UploadOfferDocumentRequestModel } from "./form.request";
import { CheckHasOfferPreparationResponse, GetDraftDetailResponseModel } from "./form.response";
import { HttpEventType, HttpResponse } from "@angular/common/http";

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

     uploadOfferDocument(
    model: UploadOfferDocumentRequestModel
  ): Observable<CustomHttpResponse> {
    const form = new FormData();
    form.append('OfferId', model.OfferId);
    form.append('TypeKey', model.TypeKey);
    form.append('File', model.File, model.File?.name ?? 'upload.pdf');

    return this.http
      .postWithProggress(
        '/api/Offer/AddOfferPdfDocumentFromForm',
        form,
        undefined,
        true
      )
      .pipe(
        filter(
          (e): e is HttpResponse<CustomHttpResponse> =>
            e.type === HttpEventType.Response
        ),
        map((res) => res.body as CustomHttpResponse)
      );
  }
}