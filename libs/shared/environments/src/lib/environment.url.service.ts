
import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';

@Injectable({ providedIn: 'root' })
export class EnvironmentUrlService {
  constructor(private cookie: CookieService) { }

  getEnvironmentURL(url: string) {
    const localhost = true;

    if (localhost) {
      return 'https://localhost:7148' + url;
    } else {
      return 'https://imcdev.acibadem.com.tr' + url;
    }
  }
}
