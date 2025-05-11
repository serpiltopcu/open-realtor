import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Injectable } from "@angular/core";
import { Observable, Subject, takeUntil } from "rxjs";
import { FindFormHouseApiService } from "./find-house-form.api.service";
import { FindFormHouseRequest } from "./find-house-form.request";


@Injectable()
export class FindFormHouseService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private findFormHouseApiService: FindFormHouseApiService
    ) { }

    addFindHouseForm(model: FindFormHouseRequest
    ): Observable<CustomHttpResponse> {
       return this.findFormHouseApiService.addFindHouseForm(model)
       .pipe(takeUntil(this.destroy$));
    }

}