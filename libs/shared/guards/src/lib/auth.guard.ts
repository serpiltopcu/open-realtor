import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Route, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '@open-realtor/login/data-access';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService,
    private router:Router
  ) {}

canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
  if (this.authService.isAuthenticated()) {
    return true;
  }

  return this.router.createUrlTree(['/home'], {
    queryParams: { returnUrl: state.url }
  });
}
}
