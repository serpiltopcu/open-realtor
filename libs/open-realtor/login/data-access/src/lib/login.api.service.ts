import { Injectable } from '@angular/core';
import {
  CustomHttpResponse,
  CustomHttpClientModule,
  HttpService,
} from '@open-realtor/shared/http-client';
import {
  FacebookLoginRequest,
  LoginRequest,
  LoginWithProviderRequest,
  RegisterRequest,
  SendPasswordResetRequest,
} from './login.request';
import {
  GetProfileResponse,
  LoginResponse,
  RequestResponse,
} from './login.response';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoginApiService {
  constructor(private http: HttpService) {}

  login(model: LoginRequest): Observable<CustomHttpResponse<LoginResponse>> {
    return this.http.post<CustomHttpResponse<LoginResponse>, LoginRequest>(
      '/api/User/Login',
      model
    );
  }

  logout() {
    return this.http.get<CustomHttpResponse<LoginResponse>>('/api/User/Logout');
  }

  loginWithProvider(
    model: LoginWithProviderRequest
  ): Observable<CustomHttpResponse<LoginResponse>> {
    return this.http.post<
      CustomHttpResponse<LoginResponse>,
      LoginWithProviderRequest
    >('/api/User/LoginWithProvider', model);
  }

  register(
    model: RegisterRequest
  ): Observable<CustomHttpResponse<RequestResponse>> {
    return this.http.post<CustomHttpResponse<RequestResponse>, RegisterRequest>(
      '/api/User/Register',
      model
    );
  }

  sendPasswordReset(
    model: SendPasswordResetRequest
  ): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse<RequestResponse>,
      SendPasswordResetRequest
    >('/api/User/ForgotPassword', model);
  }

  getUserProfile() {
    return this.http.get<CustomHttpResponse<GetProfileResponse>>(
      '/api/User/GetProfile'
    );
  }
}
