import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { LoginApiService } from "./login.api.service";
import { FacebookLoginRequest, LoginRequest, LoginWithProviderRequest, RegisterRequest, SendPasswordResetRequest } from "./login.request";
import { AfterViewInit, Injectable } from "@angular/core";
import { jwtDecode } from "jwt-decode";
import { LoginResponse, RequestResponse, UserModel } from "./login.response";
import { Observable, Subject, takeUntil } from "rxjs";
import { GoogleClientLoaderService } from '@shared/common-methods';

@Injectable({
    providedIn: 'root',
})
export class LoginService {
    destroy$: Subject<boolean> = new Subject<boolean>();
    public clientId = '198665873069-uo86qr3b69vvqtr5nnf3cgl0s6jr7upl.apps.googleusercontent.com';

    constructor(
        private loginApiService: LoginApiService) { }

    login(
        params: LoginRequest
    ): Observable<CustomHttpResponse<LoginResponse>> {
        return this.loginApiService.login(params)
            .pipe(takeUntil(this.destroy$));
    }

    facebookLogin(
        params: FacebookLoginRequest
    ): Observable<CustomHttpResponse<LoginResponse>> {
        return this.loginApiService.facebookLogin(params)
            .pipe(takeUntil(this.destroy$));
    }

    logout(): Observable<CustomHttpResponse> {
        return this.loginApiService.logout()
            .pipe(takeUntil(this.destroy$));
    }

    loginWithProvider(
        params: LoginWithProviderRequest
    ): Observable<CustomHttpResponse<LoginResponse>> {
        return this.loginApiService.loginWithProvider(params)
            .pipe(takeUntil(this.destroy$));
    }

    register(
        params: RegisterRequest
    ): Observable<CustomHttpResponse<RequestResponse>> {
        return this.loginApiService.register(params)
            .pipe(takeUntil(this.destroy$));
    }

    sendPasswordReset(model: SendPasswordResetRequest
    ): Observable<CustomHttpResponse> {
        return this.loginApiService.sendPasswordReset(model)
            .pipe(takeUntil(this.destroy$));
    }
}