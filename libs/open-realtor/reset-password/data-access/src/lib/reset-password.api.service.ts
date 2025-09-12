import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";



@Injectable({ providedIn: 'root' })
export class ResetPasswordApiService {
    constructor(
        private http: HttpService
    ) { }

    resetPassword(model: { password: string , token: string}): Observable<CustomHttpResponse> {
        return this.http.post('/api/User/ResetPassword', model);
    }

    checkResetPasswordToken(model: { token: string }): Observable<CustomHttpResponse> {
        return this.http.get('/api/User/CheckResetPasswordToken', model);
    }

}
