import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { OfferRequestModel } from "./form.request";
import { FormApiService } from "./form.api.service";

@Injectable()
export class FormService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private contactUsApiService: FormApiService
    ) { }

    addForm(model: OfferRequestModel
    ): Observable<CustomHttpResponse> {
       return this.contactUsApiService.addForm(model)
       .pipe(takeUntil(this.destroy$));
    }
}
