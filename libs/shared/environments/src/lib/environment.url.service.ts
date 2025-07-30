import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { environment } from './environment';

@Injectable({ providedIn: 'root' })
export class EnvironmentUrlService {
  constructor(private cookie: CookieService) { }
  localhost: string = 'https://localhost:7148';
  api: string = 'https://opentrue-api-drd5dnbzdmexbucq.canadacentral-01.azurewebsites.net';

  isProduction: boolean = environment.production;

  getEnvironmentURL(url: string) {

    if (!this.isProduction) {
      return this.localhost + url;
    } else {
      return this.api + url;
    }
  }

  getBaseEnvironmentURL() {
    if (!this.isProduction) {
      return this.localhost;
    } else {
      return this.api;
    }
  }
  
  getGoogleClientId() {
    return '198665873069-uo86qr3b69vvqtr5nnf3cgl0s6jr7upl.apps.googleusercontent.com'
  }

  getGoogleMapsKey() {
    return 'AIzaSyBMmFDnBLvK1YCH6zQ8FMmSHZCW5iUETb0';
  }
}