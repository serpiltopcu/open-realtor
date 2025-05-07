import { Injectable } from "@angular/core";
import { CookieService } from "ngx-cookie-service";
import { JwtHelperService } from '@auth0/angular-jwt';
import { LoginResponse } from "./login.response";
import moment from 'moment';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private user: any = null;

  constructor(
    private cookieService: CookieService
  ) { }

  setUser(userData: any) {
    this.user = userData;
  }

  setCookies(data: LoginResponse) {
    this.clear();

    this.cookieService.set('userId', data.user.id.toString(), 365, '/');
    this.cookieService.set('access_token', data.token, 365, '/');
    this.cookieService.set('NameSurname', data.user.name, 365, '/');
    this.cookieService.set(
      'session_end_time',
      moment().add(180, 'm').toISOString(true),
      365
    );

    this.setUser(data);
  }

  getUser() {
    return this.user;
  }

  getUserId(): number {
    return this.user?.id;
  }

  getUserName(): string {
    return this.user?.name;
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
    this.user = null;
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }


  clear(): void {
    this.cookieService.deleteAll();
  }
}