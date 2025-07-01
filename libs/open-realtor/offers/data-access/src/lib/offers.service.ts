import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { OffersApiService } from "./offers.api.service";
import { GetOfferListRequest, UpdateOfferRequest } from "./offers.request";
import { GetOfferListResponseModel } from "./offers.response";

@Injectable()
export class OffersService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private offersApiService: OffersApiService
    ) { }

    getList(model: GetOfferListRequest
    ): Observable<CustomHttpResponse<GetOfferListResponseModel[]>> {
        return this.offersApiService.getList(model)
            .pipe(takeUntil(this.destroy$));
    }

    getDetail(model: { Id: string }
    ): Observable<CustomHttpResponse> {
        return this.offersApiService.getDetail(model)
            .pipe(takeUntil(this.destroy$));
    }

    delete(model: { Id: string }
    ): Observable<CustomHttpResponse> {
        return this.offersApiService.delete(model)
            .pipe(takeUntil(this.destroy$));
    }

    updateOffer(model: UpdateOfferRequest
    ): Observable<CustomHttpResponse> {
        return this.offersApiService.updateOffer(model)
            .pipe(takeUntil(this.destroy$));
    }

}