import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { LoginApiService } from "./login.api.service";
import { LoginRequest } from "./login.request";
import { Injectable } from "@angular/core";
import { jwtDecode } from "jwt-decode";
import { LoginResponse } from "./login.response";
import { AuthService } from "@open-realtor/login/data-access";


@Injectable()
export class LoginService {
    private clientId = '818652287808-36o2cfestquou97fi72mojnrms00j568.apps.googleusercontent.com';
    private user: any = null;

    constructor(
        private loginApiService: LoginApiService,
        private authService: AuthService
    ) { }

    login(
        params: LoginRequest
    ): void {
        return this.loginApiService.login(params);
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
        this.setUserModel(decoded.name, decoded.email);
    }

    setUserModel(name: string = 'Serpil', email: string = 'testmail@gmail.com') {
        var response: LoginResponse = {
            token: 'asdasdasdasdasdasdqweww',
            user: {
                id: 1,
                name: name,
                email: email,
            }
        };

        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.authService.setUser(response.user);
    }


}