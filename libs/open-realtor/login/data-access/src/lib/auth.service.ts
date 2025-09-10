import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { GetProfileResponse, LoginResponse } from './login.response';
import moment from 'moment';
import { Router } from '@angular/router';
import { LoginService } from './login.service';
import { RoleTypeKeyModel } from './login.request';
import { CustomHttpResponse } from '@open-realtor/shared/http-client/src';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private jwtHelper = new JwtHelperService();

  constructor(
    private cookieService: CookieService,
    private router: Router,
    private loginService: LoginService
  ) {}

  setCookies(data: LoginResponse) {
    this.clear();

    this.cookieService.set('access_token', data.Token, 365, '/');
    this.cookieService.set('refresh_token', data.Token, 365, '/');
    this.cookieService.set('NameSurname', data.User.Name, 365, '/');
    this.cookieService.set('Surname', data.User.SurName, 365, '/');
    if (data.User.PhoneNumber)
      this.cookieService.set('PhoneNumber', data.User.PhoneNumber, 365, '/');
    this.cookieService.set('Email', data.User.Email, 365, '/');
    this.cookieService.set(
      'session_start_time',
      moment().toISOString(true),
      365
    );
    this.cookieService.set(
      'session_end_time',
      moment().add(180, 'm').toISOString(true),
      365
    );
  }

  getDecodedToken(): any {
    const token = this.getAccessToken();
    if (!token) return null;

    try {
      return this.jwtHelper.decodeToken(token);
    } catch (e) {
      console.warn('JWT decode failed', e);
      return null;
    }
  }

  getUserId(): string | null {
    const decoded = this.getDecodedToken();
    return decoded?.UserId || null;
  }

  getRole(): string | null {
    const decoded = this.getDecodedToken();
    const roleClaim =
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';
    return decoded?.[roleClaim] || null;
  }

  getAccessToken(): string | null {
    return this.cookieService.get('access_token');
  }

  getUserName(): string | null {
    return this.cookieService.get('NameSurname');
  }

  getSurname(): string | null {
    return this.cookieService.get('Surname');
  }

  getPhoneNumber(): string | null {
    return this.cookieService.get('PhoneNumber') || null;
  }

  getUserEmail(): string | null {
    return this.cookieService.get('Email') ?? null;
  }

  get isAuthenticated(): boolean {
    if (!this.cookieService.get('access_token')) return false;

    const token = this.cookieService.get('access_token');
    const isExpired = this.jwtHelper.isTokenExpired(token);

    return !isExpired;
  }

  get isAdmin(): boolean {
    return this.getRole() === RoleTypeKeyModel.Admin;
  }

  logout() {
    this.loginService.logout().subscribe();
    this.clear();
    this.router.navigate(['/']);
  }

  clear(): void {
    this.cookieService.delete('access_token');
    this.cookieService.delete('refresh_token');
    this.cookieService.delete('NameSurname');
    this.cookieService.delete('Surname');
    this.cookieService.delete('PhoneNumber');
    this.cookieService.delete('Email');
    this.cookieService.delete('session_start_time');
    this.cookieService.delete('session_end_time');
  }

  getUserProfile(): Observable<CustomHttpResponse<GetProfileResponse>> {
    return this.loginService.getUserProfile();
  }
}
