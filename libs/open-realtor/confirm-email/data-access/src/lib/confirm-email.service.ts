import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { ConfirmEmailApiService } from "./confirm-email.api.service";
import { Observable, Subject, takeUntil } from "rxjs";


@Injectable()
export class ConfirmEmailService {
    destroy$: Subject<boolean> = new Subject<boolean>();
    constructor(
        private confirmEmailApiService: ConfirmEmailApiService
    ) { }

    confirmEmail(model: { Code: string }
    ): Observable<CustomHttpResponse> {
        return this.confirmEmailApiService.confirmEmail(model)
            .pipe(takeUntil(this.destroy$));
    }
}
