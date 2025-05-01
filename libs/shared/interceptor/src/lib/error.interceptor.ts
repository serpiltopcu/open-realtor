import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DISABLE_INTERCEPTOR } from '@open-realtor/shared/http-client';
import { AlertService } from '@open-realtor/shared/services/alert';
import { catchError, EMPTY, Observable } from 'rxjs';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private alertService: AlertService
  ) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    if (request.context.get(DISABLE_INTERCEPTOR)) {
      return next.handle(request);
    } else {
      return next.handle(request).pipe(
        catchError((error: HttpErrorResponse) => {
          if (error) {
            this.alertService.open({
              title: this.getErrorTitle(error),
              message: error?.error?.ResultText || this.getErrorMessage(error),
              type: 'danger',
            });
          }
          return EMPTY;
        })
      );
    }
  }

  private getErrorTitle(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'errorInterceptor.anErrorOccurred';
    } else if (error.status === 400) {
      return 'errorInterceptor.badRequest';
    } else if (error.status === 401) {
      return 'errorInterceptor.unauthorized';
    } else if (error.status === 403) {
      return 'errorInterceptor.forbidden';
    } else if (error.status === 404) {
      return 'errorInterceptor.notFound';
    } else if (error.status === 500) {
      return 'errorInterceptor.internalServerError';
    } else {
      return 'errorInterceptor.error';
    }
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'errorInterceptor.internetAndConnection';
    } else if (error.status === 400) {
      return 'errorInterceptor.invalid';
    } else if (error.status === 401) {
      return 'errorInterceptor.authorized';
    } else if (error.status === 403) {
      return 'errorInterceptor.permissionError'    ;
    } else if (error.status === 404) {
      return 'errorInterceptor.notFoundDesc';
    } else if (error.status === 500) {
      return 'errorInterceptor.serverError';
    } else {
      return (
        error.error.ResultText ||
        error.error.message ||
        'errorInterceptor.anErrorOccurred')
     ;
    }
  }
}
