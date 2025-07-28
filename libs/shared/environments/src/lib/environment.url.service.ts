import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';

@Injectable({ providedIn: 'root' })
export class EnvironmentUrlService {
  constructor(private cookie: CookieService) { }
  localhost: string = 'https://localhost:7148';
  api: string = 'https://opentrue-api-drd5dnbzdmexbucq.canadacentral-01.azurewebsites.net';

  isLocalhost: boolean = false;

  getEnvironmentURL(url: string) {

    if (this.isLocalhost) {
      return this.localhost + url;
    } else {
      return this.api + url;
    }
  }

  getBaseEnvironmentURL() {
    if (this.isLocalhost) {
      return this.localhost;
    } else {
      return this.api;
    }
  }

  getFacebookClientId() {
    return '24477297945228692'
  }

  getGoogleClientId() {
    return '198665873069-uo86qr3b69vvqtr5nnf3cgl0s6jr7upl.apps.googleusercontent.com'
  }

  getGoogleMapsKey() {
    return 'AIzaSyBMmFDnBLvK1YCH6zQ8FMmSHZCW5iUETb0';
  }
}