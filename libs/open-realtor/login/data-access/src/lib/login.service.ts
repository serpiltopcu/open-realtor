import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { LoginApiService } from "./login.api.service";
import { LoginRequest, RegisterRequest } from "./login.request";
import { Injectable } from "@angular/core";
import { jwtDecode } from "jwt-decode";
import { LoginResponse, RequestResponse, UserModel } from "./login.response";
import { AuthService } from "@open-realtor/login/data-access";
import { Observable, Subject, takeUntil } from "rxjs";


@Injectable({
    providedIn: 'root',
  })
export class LoginService {
    destroy$: Subject<boolean> = new Subject<boolean>();
    private clientId = '818652287808-36o2cfestquou97fi72mojnrms00j568.apps.googleusercontent.com';
    private user: any = null;
    private loginSuccessSubject = new Subject<any>();
    loginSuccess$ = this.loginSuccessSubject.asObservable();

    constructor(
        private loginApiService: LoginApiService,
        private authService: AuthService
    ) { }

    login(
        params: LoginRequest
    ): Observable<CustomHttpResponse<LoginResponse>> {
       return this.loginApiService.login(params)
       .pipe(takeUntil(this.destroy$));
    }

    register(
        params: RegisterRequest
    ): Observable<CustomHttpResponse<RequestResponse>> {
       return this.loginApiService.register(params)
       .pipe(takeUntil(this.destroy$));
    }

    initializeGoogleSignIn() {
        // @ts-ignore
        google.accounts.id.initialize({
            client_id: this.clientId,
            callback: (response: any) => this.handleCredentialResponse(response)
        });
        // @ts-ignore
        google.accounts.id.renderButton(
            document.getElementById('google-button'),
            { size: 'large' }
        );
        
    }

    handleCredentialResponse(response: any) {
        const decoded: any = jwtDecode(response.credential);
        console.log('Decoded user info', decoded);
        this.setUserModel(response);
        this.loginSuccessSubject.next(response);
    }

    setUserModel(model:UserModel) {
        localStorage.setItem('token', model.Token);
        localStorage.setItem('user', JSON.stringify(model.User));
    }


}