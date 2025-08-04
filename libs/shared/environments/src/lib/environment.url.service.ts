import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { environment } from './environment';

@Injectable({ providedIn: 'root' })
export class EnvironmentUrlService {
  constructor(private cookie: CookieService) {}
  localhost: string = environment.localhost;
  api: string = environment.baseUrl;

  isProduction: boolean = environment.production;

  getEnvironmentURL(url: string) {
    console.log('isproduction', this.isProduction);
    if (!this.isProduction) {
      console.log(this.localhost);
      return this.localhost + url;
    } else {
      console.log(this.api);

      return this.api + url;
    }
  }

  getBaseEnvironmentURL() {
    if (!this.isProduction) {
      console.log(this.localhost);

      return this.localhost;
    } else {
      console.log(this.api);
      return this.api;
    }
  }

  getGoogleClientId() {
    return '198665873069-uo86qr3b69vvqtr5nnf3cgl0s6jr7upl.apps.googleusercontent.com';
  }

  getGoogleMapsKey() {
    return 'AIzaSyBMmFDnBLvK1YCH6zQ8FMmSHZCW5iUETb0';
  }
}
