import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { HomePreferenceApiService } from "./home-preferences.api.service";
import { GetHomePreferenceListRequest } from "./home-preferences.request";

@Injectable()
export class HomePreferenceService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private homePreferenceApiService: HomePreferenceApiService
    ) { }

    getList(model: GetHomePreferenceListRequest
    ): Observable<CustomHttpResponse> {
        return this.homePreferenceApiService.getList(model)
            .pipe(takeUntil(this.destroy$));
    }

    delete(model: { Id: string }
    ): Observable<CustomHttpResponse> {
        return this.homePreferenceApiService.delete(model)
            .pipe(takeUntil(this.destroy$));
    }


}