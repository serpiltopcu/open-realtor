import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { OffersApiService } from "./offers.api.service";
import { GetOfferListRequest } from "./offers.request";

@Injectable()
export class OffersService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private offersApiService: OffersApiService
    ) { }

    getList(model: GetOfferListRequest
    ): Observable<CustomHttpResponse> {
       return this.offersApiService.getList(model)
       .pipe(takeUntil(this.destroy$));
    }
}
