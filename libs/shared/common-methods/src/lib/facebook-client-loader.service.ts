import { Injectable, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@open-realtor/open-realtor/login/data-access/src';
import { EnvironmentUrlService } from '@open-realtor/shared/environments/src';

@Injectable({ providedIn: 'root' })
export class FacebookClientLoaderService implements OnInit, OnDestroy {

    constructor(
        private router: Router,
        private environmentUrlService: EnvironmentUrlService,
        private authService: AuthService
    ) { }

    facebookAppId!: string;
    redirectUri!: string;
    popupWindow: Window | null = null;
    messageListener = this.handleMessage.bind(this);

    ngOnInit() {
        this.facebookAppId = this.environmentUrlService.getFacebookClientId();
        this.redirectUri = this.environmentUrlService.getEnvironmentURL('/facebook-popup-callback.html');
        window.addEventListener('message', this.messageListener, false);

    }

    ngOnDestroy() {
        window.removeEventListener('message', this.messageListener, false);
    }

    handleMessage(event: MessageEvent) {
        // Gerekirse burada event.origin kontrolü yap
        console.log('Message received from popup:', event);

        if (event.data && event.data.accessToken) {
            console.log('Access Token:', event.data.accessToken);

            // Login sonrası işlemler burada

            // Popup kapanabilir zaten redirect sayfası kapatıyor
            // Burada popupWindow.close() çağırmak genellikle gereksiz veya hata verir
        }
    }
    login() {
        const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${this.facebookAppId}&redirect_uri=${encodeURIComponent(this.redirectUri)}&response_type=token&scope=email,public_profile`;
        // const popup = window.open('', 'fbPopup', 'width=500,height=600');

        const popup = window.open(
            authUrl,
            'fbLogin',
            'width=600,height=600'
        );

        // popup'dan mesaj dinle
        window.addEventListener('message', this.handleFbLoginMessage.bind(this), false);
    }

    handleFacebookLoginResponse(event: MessageEvent) {
        if (event.origin !== this.environmentUrlService.getBaseEnvironmentURL()) return;

        const user = event.data?.user;
        if (user) {
            localStorage.setItem('fb_user', JSON.stringify(user));
            this.router.navigate(['/#']);
        }
    }

    handleFbLoginMessage(event: MessageEvent) {
        if (event.origin !== this.environmentUrlService.getBaseEnvironmentURL()) return;

        const { accessToken, user } = event.data;

        if (accessToken) {

            window.removeEventListener('message', this.handleFbLoginMessage);

        }
    }
}
