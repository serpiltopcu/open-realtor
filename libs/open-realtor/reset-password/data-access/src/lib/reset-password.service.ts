import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { ResetPasswordApiService } from "./reset-password.api.service";


@Injectable()
export class ResetPasswordService {
    destroy$: Subject<boolean> = new Subject<boolean>();
    constructor(
        private resetPasswordApiService: ResetPasswordApiService
    ) { }

    resetPassword(model: { password: string, token: string }
    ): Observable<CustomHttpResponse> {
        return this.resetPasswordApiService.resetPassword(model)
            .pipe(takeUntil(this.destroy$));
    }

    checkToken(model: { token: string }
    ): Observable<CustomHttpResponse> {
        return this.resetPasswordApiService.checkToken(model)
            .pipe(takeUntil(this.destroy$));
    }
}
