import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '@open-realtor/shared/environments';
import { AuthService, LoginService, ProviderTypeKeyModel } from '@open-realtor/open-realtor/login/data-access/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FacebookClientLoaderService {
    private facebookAppId = environment.facebookConfig.clientId;
    private redirectUri = environment.facebookConfig.ReturnUri;

    constructor(
        private router: Router,
        private authService: AuthService,
        private loginService: LoginService,
        private alertService: AlertService,
        public route: ActivatedRoute,
    ) { }


    login(): Observable<void> {
  const state = crypto.randomUUID(); // CSRF koruması
        sessionStorage.setItem('fb_oauth_state', state);

        const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${this.facebookAppId}` +
            `&redirect_uri=${encodeURIComponent(this.redirectUri)}` +
            `&response_type=code` +
            `&scope=email,public_profile` +
            `&state=${state}`;

        window.location.href = authUrl;
    return of(void 0); // Observable<void> döndür
  }

    handleLoginRedirect(): void {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');

        const storedState = sessionStorage.getItem('fb_oauth_state');

        if (!code || !state || state !== storedState) {
            this.router.navigate(['/']);
            this.alertService.open({ message: 'Invalid state or missing code', type: 'danger' });
            return;
        }

        sessionStorage.removeItem('fb_oauth_state');

        this.loginService.loginWithProvider({ Code: code, Type:ProviderTypeKeyModel.Facebook }).subscribe({
            next: (response) => {
                if (response.Success) {
                    this.authService.setCookies(response.Result);
                    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
                    this.router.navigateByUrl(returnUrl);
                } else {
                    this.alertService.open({ message: response.ResultText, type: 'danger' });
                }
                this.router.navigate(['/'])
            },
            error: (err) => {
                this.alertService.open({ message: 'Facebook login failed', type: 'danger' });
                this.router.navigate(['/']);
            }
        });
    }
}
