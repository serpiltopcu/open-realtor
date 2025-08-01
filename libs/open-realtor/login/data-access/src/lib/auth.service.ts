import { Injectable } from "@angular/core";
import { CookieService } from "ngx-cookie-service";
import { JwtHelperService } from '@auth0/angular-jwt';
import { LoginResponse } from "./login.response";
import moment from 'moment';
import { Router } from "@angular/router";
import { LoginService } from "./login.service";
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(
    private cookieService: CookieService,
    private router: Router,
    private loginService: LoginService
  ) { }

  setCookies(data: LoginResponse) {
    this.clear();

    this.cookieService.set('userId', data.User.Id.toString(), 365, '/');
    this.cookieService.set('access_token', data.Token, 365, '/');
    this.cookieService.set('refresh_token', data.Token, 365, '/');
    this.cookieService.set('NameSurname', data.User.Name, 365, '/');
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

  
  private setTimeCookies(): void {
    const newStartTime = moment().startOf('minute').toISOString(true);
    const newEndTime = moment()
      .add(180, 'minutes')
      .startOf('minute')
      .toISOString(true);

    const existingStartTime = this.cookieService.get('session_start_time');
    const existingEndTime = this.cookieService.get('session_end_time');

    if (existingStartTime === newStartTime && existingEndTime === newEndTime) {
      return;
    }

    this.cookieService.delete('session_start_time', '/');
    this.cookieService.delete('session_end_time', '/');
    this.cookieService.delete('session_start_time', window.location.pathname);
    this.cookieService.delete('session_end_time', window.location.pathname);

    this.cookieService.set('session_start_time', newStartTime, {
      expires: 365,
      path: '/',
    });
    this.cookieService.set('session_end_time', newEndTime, {
      expires: 365,
      path: '/',
    });
  }

  getUserId(): string | null{
    return this.cookieService.get('userId');
  }

  getAccessToken(): string| null {
    return this.cookieService.get('access_token');
  }

  getUserName(): string | null{
    return this.cookieService.get('NameSurname');
  }

  getPhoneNumber(): string | null {
    return this.cookieService.get('PhoneNumber') ==="null" ? null : this.cookieService.get('PhoneNumber');
  }

  getEmail(): string | null {
    return this.cookieService.get('Email') ==="null" ? null : this.cookieService.get('Email');
  }


  isAuthenticated(): boolean {
    if (!this.cookieService.get('access_token')) return false;

    const helper = new JwtHelperService();
    const token = this.cookieService.get('access_token');
    const isExpired = helper.isTokenExpired(token);

    return !isExpired;
  }

  logout() {
    this.loginService.logout().subscribe();
    this.router.navigate(['/']); 
    this.clear();

  }


  clear(): void {
    this.cookieService.deleteAll();
  }
}