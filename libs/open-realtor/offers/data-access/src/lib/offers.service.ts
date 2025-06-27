import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { OffersApiService } from "./offers.api.service";
import { DeleteOfferRequest, GetOfferListRequest } from "./offers.request";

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

    getDetail(model: { Id: string }
    ): Observable<CustomHttpResponse> {
        return this.offersApiService.getDetail(model)
            .pipe(takeUntil(this.destroy$));
    }

    deleteOffer(model: DeleteOfferRequest
    ): Observable<CustomHttpResponse> {
        return this.offersApiService.deleteOffer(model)
            .pipe(takeUntil(this.destroy$));
    }
}