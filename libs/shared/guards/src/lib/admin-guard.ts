// admin.guard.ts
import { CanMatchFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '@open-realtor/login/data-access';

export const AdminGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated && auth.isAdmin) return true;

  return auth.isAuthenticated
    ? router.parseUrl('/dashboard/offers')
    : router.parseUrl('/');
};
