import { Injectable } from '@angular/core';
import { environment } from './environment';

@Injectable({ providedIn: 'root' })
export class EnvironmentUrlService {
  constructor() {}
  api: string = environment.baseUrl;

  getEnvironmentURL(url: string) {
    return this.api + url;
  }

  getBaseEnvironmentURL() {
    return this.api;
  }
}
