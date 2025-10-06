import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { EnvironmentUrlService } from '@open-realtor/shared/environments/src';
import {
  DISABLE_AUTHORIZATION,
  DISABLE_INTERCEPTOR,
} from '@open-realtor/shared/http-client/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import moment from 'moment';
import { CookieService } from 'ngx-cookie-service';
import {
  BehaviorSubject,
  Observable,
  distinctUntilChanged,
  filter,
  switchMap,
} from 'rxjs';
import { AuthService } from '@open-realtor/login/data-access';

@Injectable({
  providedIn: 'root',
})
export class TokenInterceptor implements HttpInterceptor {
  completeSession = false;
  refreshToken$ = new BehaviorSubject<string>('');
  refreshTokenSubscription$ = this.refreshToken$.asObservable();
  environmentUrlService = inject(EnvironmentUrlService);

  constructor(
    private cookie: CookieService,
    private alertService: AlertService,
    private authService: AuthService
  ) {
    this.refreshToken();
  }

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    const accessToken = this.cookie.get('access_token');
    const isFormData = request.body instanceof FormData;

    if (accessToken && !request.context.get(DISABLE_AUTHORIZATION)) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    }

    if (!isFormData) {
      request = request.clone({
        setHeaders: {
          'Content-Type': 'application/json',
        },
      });
    } else {
      let headers = request.headers;
      if (headers.has('Content-Type')) {
        headers = headers.delete('Content-Type');
      }
      request = request.clone({ headers });
    }

    if (request.context.get(DISABLE_INTERCEPTOR)) {
      return next.handle(request);
    } else {
      return next.handle(this.checkUserSessionTime(request));
    }
  }

  private checkUserSessionTime(
    request: HttpRequest<unknown>
  ): HttpRequest<unknown> {
    const sessionStartTime = this.cookie.get('session_start_time');
    const sessionEndTime = this.cookie.get('session_end_time');

    if (sessionStartTime && sessionEndTime) {
      const startTime = moment(sessionStartTime);
      const endTime = moment(sessionEndTime);

      if (startTime.isValid() && endTime.isValid()) {
        if (moment().isBetween(startTime, endTime)) {
          this.setTimeCookies();
          this.sessionControl();
          this.completeSession = false;
        } else {
          if (!this.completeSession) {
            const url =
              this.environmentUrlService.getEnvironmentURL('/api/user/logout');
            fetch(url, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${this.cookie.get('access_token')}`,
              },
            })
              .then((res) => res.json())
              .then((res) => {
                if (res.Success) {
                  this.logout();
                }
              });
          }

          this.completeSession = true;
        }
      } else {
        this.logout();
      }
    }

    return request;
  }

  private setTimeCookies(): void {
    const newStartTime = moment().startOf('minute').toISOString(true);
    const newEndTime = moment()
      .add(180, 'minutes')
      .startOf('minute')
      .toISOString(true);

    const existingStartTime = this.cookie.get('session_start_time');
    const existingEndTime = this.cookie.get('session_end_time');

    if (existingStartTime === newStartTime && existingEndTime === newEndTime) {
      return;
    }

    this.cookie.delete('session_start_time', '/');
    this.cookie.delete('session_end_time', '/');
    this.cookie.delete('session_start_time', window.location.pathname);
    this.cookie.delete('session_end_time', window.location.pathname);

    this.cookie.set('session_start_time', newStartTime, {
      expires: 365,
      path: '/',
    });
    this.cookie.set('session_end_time', newEndTime, {
      expires: 365,
      path: '/',
    });
  }

  private sessionControl(): void {
    const helper = new JwtHelperService();
    const token = this.cookie.get('access_token');
    const isExpired = helper.isTokenExpired(token);
    const remainingTime = moment(helper.getTokenExpirationDate(token)).diff(
      moment(),
      'minutes'
    );

    const refreshTime =
      (moment(helper.getTokenExpirationDate(token)).diff(
        moment.unix(helper.decodeToken(token).nbf),
        'minutes'
      ) /
        3) *
      2;

    if (remainingTime > 0 && remainingTime <= refreshTime) {
      this.getToken();
    } else if (isExpired && remainingTime <= 0) {
      this.logout();
    }
  }

  private refreshToken(): void {
    this.refreshTokenSubscription$
      .pipe(
        filter((refreshToken) => refreshToken !== ''),
        distinctUntilChanged(),
        switchMap((refreshToken: string) => {
          const url = this.environmentUrlService.getEnvironmentURL(
            '/api/user/RefreshToken'
          );
          return fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              RefreshToken: refreshToken,
            }),
          })
            .then((res) => res.json())
            .then((res) => res);
        })
      )
      .subscribe((res) => {
        if (res.Success) {
          this.setToken(res.Result.Token, res.Result.RefreshToken);
          this.setTimeCookies();
        } else {
          this.alertService.open({
            message: 'Token refresh failed. Please login again.',
            type: 'danger',
          });
          this.logout();
        }
      });
  }

  private setToken(token: string, refreshToken: string) {
    this.cookie.set('access_token', token, 365, '/');
    this.cookie.set('refresh_token', refreshToken, 365, '/');
  }

  private getToken(): void {
    const refreshToken = this.cookie.get('refresh_token');
    if (refreshToken) {
      this.refreshToken$.next(this.cookie.get('refresh_token'));
    } else {
      this.logout();
    }
  }

  private logout(): void {
    this.alertService.open({
      message: 'Session timeout',
      type: 'danger',
    });
    this.authService.clear();

    window.location.href = window.location.origin;
  }
}
