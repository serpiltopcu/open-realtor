import { Injectable, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class FacebookClientLoaderService implements OnInit, OnDestroy {
    facebookAppId = '24477297945228692';
    redirectUri = 'http://localhost:4300/facebook-popup-callback.html';

    constructor(private router: Router) { }
    popupWindow: Window | null = null;
    messageListener = this.handleMessage.bind(this);

    ngOnInit() {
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
        if (event.origin !== 'http://localhost:4300') return;

        const user = event.data?.user;
        if (user) {
            console.log('Facebook kullanıcısı:', user);
            localStorage.setItem('fb_user', JSON.stringify(user));
            this.router.navigate(['/dashboard']); // veya login sonrası yönlendirilecek başka bir sayfa
        }
    }

    handleFbLoginMessage(event: MessageEvent) {
        // event.origin kontrol et: sadece güvenilir originlerden kabul et
        if (event.origin !== 'http://localhost:4300') return;

        // event.data içindeki access token ve user bilgilerini al
        const { accessToken, user } = event.data;

        if (accessToken) {
            // Token varsa kullanıcı bilgilerini alıp işle
            console.log('Facebook login başarılı:', user);

            // Event listener'ı kaldır
            window.removeEventListener('message', this.handleFbLoginMessage);

            // Popup kapanmış olmalı, devam et
        }
    }
}
