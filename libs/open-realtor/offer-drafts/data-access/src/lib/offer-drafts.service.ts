
import { Observable, Subject, takeUntil } from "rxjs";
import { OfferDraftApiService } from "./offer-drafts.api.service";
import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client/src";

@Injectable()
export class OfferDraftsService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private OfferDraftApiService: OfferDraftApiService
    ) { }

      getList(): Observable<CustomHttpResponse> {
        return this.OfferDraftApiService.getList()
            .pipe(takeUntil(this.destroy$));
    }
}