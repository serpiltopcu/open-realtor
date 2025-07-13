import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";



@Injectable({ providedIn: 'root' })
export class ConfirmEmailApiService {
    constructor(
        private http: HttpService
    ) { }

    confirmEmail(model: { Code: string }): Observable<CustomHttpResponse> {
        return this.http.post('/api/User/ConfirmEmail', model);
    }
}
