import { Injectable } from "@angular/core";
import { CustomHttpResponse, CustomHttpClientModule, HttpService } from "@open-realtor/shared/http-client";
import { LoginRequest, RegisterRequest } from "./login.request";
import { LoginResponse, RequestResponse } from "./login.response";
import { Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class LoginApiService {
  constructor(
    private http: HttpService
  ) { }


  login(model: LoginRequest): Observable<CustomHttpResponse<LoginResponse>> {
     return this.http.post<
      CustomHttpResponse<LoginResponse>,
      LoginRequest>('/api/User/Login', model);

  }

  register(model: RegisterRequest): Observable<CustomHttpResponse<RequestResponse>> {
     return this.http.post<
      CustomHttpResponse<RequestResponse>,
      RegisterRequest>('/api/User/Register', model);

  }
}
