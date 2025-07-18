import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, of, Subject, takeUntil, tap } from "rxjs";
import { AddDraftRequestModel, AddPhoneVerificationRequestModel, OfferRequestModel } from "./form.request";
import { FormApiService } from "./form.api.service";
import { GetDraftDetailResponseModel } from "./form.response";

@Injectable()
export class FormService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private formApiService: FormApiService
    ) { }

    addForm(model: OfferRequestModel
    ): Observable<CustomHttpResponse> {
        return this.formApiService.addForm(model)
            .pipe(takeUntil(this.destroy$));
    }


    getDraft(): Observable<CustomHttpResponse<GetDraftDetailResponseModel>> {
        let draftId = localStorage.getItem('draft_id');
        if (draftId == null)
            return new Observable<CustomHttpResponse<GetDraftDetailResponseModel>>();

        let model: { Id: string } = { Id: draftId };

        return this.formApiService.getDraft(model)
            .pipe(takeUntil(this.destroy$));
    }

    addDraft(model: AddDraftRequestModel
    ): Observable<CustomHttpResponse<string>> {
        return this.formApiService.addDraft(model)
            .pipe(
                takeUntil(this.destroy$),
                tap((res) => {
                    if (res.Result != '0') { localStorage.setItem('draft_id', res.Result); }
                })
            );
    }

    checkHasOfferPreparation(): Observable<CustomHttpResponse<boolean>> {
        return this.formApiService.checkHasOfferPreparation()
            .pipe(takeUntil(this.destroy$));
    }

    addPreparation(): Observable<CustomHttpResponse> {
        return this.formApiService.addPreparation()
            .pipe(takeUntil(this.destroy$));
    }

    addPhoneVerification(model: AddPhoneVerificationRequestModel): Observable<CustomHttpResponse> {
        return this.formApiService.addPhoneVerification(model)
            .pipe(takeUntil(this.destroy$));
    }

    checkPhoneVerification(): Observable<CustomHttpResponse<boolean>> {
        return this.formApiService.checkPhoneVerification()
            .pipe(takeUntil(this.destroy$));
    }

    getUploadedDocuments() {
    return of([
      { Id: '1', FileName: 'ID.pdf', UploadDate: new Date('2024-01-01') },
      { Id: '2', FileName: 'Bill.jpg', UploadDate: new Date('2024-02-01') },
    ]);
  }
}