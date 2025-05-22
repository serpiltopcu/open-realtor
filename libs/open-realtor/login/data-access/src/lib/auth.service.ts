import { Injectable } from "@angular/core";
import { CookieService } from "ngx-cookie-service";
import { JwtHelperService } from '@auth0/angular-jwt';
import { LoginResponse } from "./login.response";
import moment from 'moment';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(
    private cookieService: CookieService
  ) { }

  setCookies(data: LoginResponse) {
    this.clear();

    this.cookieService.set('userId', data.User.Id.toString(), 365, '/');
    this.cookieService.set('access_token', data.Token, 365, '/');
    this.cookieService.set('NameSurname', data.User.Name, 365, '/');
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

  getUserId(): string {
    return this.cookieService.get('userId');
  }

  getAccessToken(): string {
    return this.cookieService.get('access_token');
  }

  getUserName(): string {
    return this.cookieService.get('NameSurname');
  }


  isAuthenticated(): boolean {
    // return !!this.user;

    if (!this.cookieService.get('access_token')) return false;

    const helper = new JwtHelperService();
    const token = this.cookieService.get('access_token');
    const isExpired = helper.isTokenExpired(token);

    return !isExpired;
  }

  logout() {
    this.clear();
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }


  clear(): void {
    this.cookieService.deleteAll();
  }
}