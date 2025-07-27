import { Injectable, inject } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
} from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  distinctUntilChanged,
  filter,
  switchMap,
} from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { AlertService } from '@open-realtor/shared/services/alert';
import moment from 'moment';
import { JwtHelperService } from '@auth0/angular-jwt';
import {
  DISABLE_AUTHORIZATION,
  DISABLE_INTERCEPTOR,
} from '@open-realtor/shared/http-client';
import { EnvironmentUrlService } from '@open-realtor/shared/environments';
import { AuthService } from '@open-realtor/login/data-access';
import { Router } from '@angular/router';
import { Dialog } from '@angular/cdk/dialog';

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
    private authService: AuthService,
    private router: Router,
    private dialog: Dialog
  ) {
    this.refreshToken();
  }

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    const accessToken = this.cookie.get('access_token');
    if (accessToken && !request.context.get(DISABLE_AUTHORIZATION)) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${this.cookie.get('access_token')}`,
        },
      });
    }

    request = request.clone({
      setHeaders: {
        'Content-Type': 'application/json',
      },
    });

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
          this.handleLogout();
        }
      } else {
        this.logout();
      }
    }

    return request;
  }

  private handleLogout() {
    const url = this.environmentUrlService.getEnvironmentURL(
      '/api/user/logout'
    );

    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // access_token süresi geçmiş olabilir, isteğe opsiyonel ekle
        Authorization: this.cookie.check('access_token')
          ? `Bearer ${this.cookie.get('access_token')}`
          : '',
        body: JSON.stringify({})
      },
    })
      .then((r) => (r.ok ? r.json() : { Success: r.status === 401 }))
      .then(() => this.logout())
      .catch(() => this.logout()); // ağ hatası vs.

    this.completeSession = true;
  }


  private setTimeCookies(): void {
    const newStartTime = moment().toISOString(true);
    const newEndTime = moment().add(15, 'minutes').toISOString(true);

    this.cookie.delete('session_start_time', '/');
    this.cookie.delete('session_end_time', '/');

    const currentStartTime = this.cookie.get('session_start_time');
    const currentEndTime = this.cookie.get('session_end_time');

    // Güncel cookie’leri kontrol eder ve mevcut değilse veya değişmişse yeni değerlerle set et.
    if (!currentStartTime || currentStartTime !== newStartTime) {
      this.cookie.set('session_start_time', newStartTime, {
        expires: 365,
        path: '/',
      });
    }

    if (!currentEndTime || currentEndTime !== newEndTime) {
      this.cookie.set('session_end_time', newEndTime, {
        expires: 365,
        path: '/',
      });
    }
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
  }

  private getToken(): void {
    const refreshToken = this.cookie.get('access_token');
    if (refreshToken) {
      this.refreshToken$.next(this.cookie.get('access_token'));
    } else {
      this.logout();
    }
  }

  private logout(): void {
    this.alertService.open({
      message: 'Session timeout',
      type: 'danger',
    });
    this.dialog.closeAll();
    this.authService.clear();
    this.router.navigate(['/']);
  }
}