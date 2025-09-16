import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { environment } from './environment';

@Injectable({ providedIn: 'root' })
export class EnvironmentUrlService {
  constructor(private cookie: CookieService) {}
  api: string = environment.baseUrl;

  isProduction: boolean = environment.name == 'prod';

  getEnvironmentURL(url: string) {
    return this.api + url;
  }

  getBaseEnvironmentURL() {
    return this.api;
  }
}
