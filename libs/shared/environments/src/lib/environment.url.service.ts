import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';

@Injectable({ providedIn: 'root' })
export class EnvironmentUrlService {
  constructor(private cookie: CookieService) { }

  getEnvironmentURL(url: string) {
    const localhost = false;

    if (localhost) {
      return 'https://localhost:7148' + url;
    } else {
      return 'https://opentrue-api-drd5dnbzdmexbucq.canadacentral-01.azurewebsites.net' + url;
    }
  }

  getBaseEnvironmentURL() {
    const localhost = false;

    if (localhost) {
      return 'https://localhost:7148';
    } else {
      return 'https://opentrue-api-drd5dnbzdmexbucq.canadacentral-01.azurewebsites.net';
    }
  }

  getFacebookClientId() {
    return '24477297945228692'
  }

  getGoogleClientId(){
    return '198665873069-uo86qr3b69vvqtr5nnf3cgl0s6jr7upl.apps.googleusercontent.com'
  }

  getGoogleMapsKey(){
    return 'AIzaSyBMmFDnBLvK1YCH6zQ8FMmSHZCW5iUETb0';
  }
}