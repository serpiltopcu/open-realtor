import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { AuthService } from '@open-realtor/login/data-access';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  canActivate(): boolean {
    if (this.authService.isAuthenticated()) {
      return true;
    }
    window.localStorage.removeItem('login');
    window.location.href = window.location.origin + '/#/login';
    return false;
  }
}
