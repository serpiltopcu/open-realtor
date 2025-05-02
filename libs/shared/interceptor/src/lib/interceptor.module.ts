import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CookieService } from 'ngx-cookie-service';
import { ErrorInterceptor } from './error.interceptor';
import { TokenInterceptor } from './token.interceptor';
import { AuthService } from '@open-realtor/open-realtor/login/data-access/src';
import { AlertService, SharedAlertModule } from '@open-realtor/shared/services/alert/src';

@NgModule({
  imports: [CommonModule, SharedAlertModule],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorInterceptor,
      multi: true,
      deps: [AlertService],
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TokenInterceptor,
      multi: true,
      deps: [CookieService, AlertService, AuthService, MatSnackBar],
    },
  ],
})
export class InterceptorModule {}
