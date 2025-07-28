import { Injectable } from '@angular/core';
import { EnvironmentUrlService } from '@open-realtor/shared/environments/src';

@Injectable({ providedIn: 'root' })
export class GoogleClientLoaderService {

constructor(private environmentUrlService: EnvironmentUrlService){}

  load(): Promise<void> {
  return new Promise((resolve, reject) => {
    const scriptId = this.environmentUrlService.getGoogleClientId();
    if (document.getElementById(scriptId)) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.id = scriptId;

    script.onload = () => {
      resolve();
    };

    script.onerror = () => {
      reject('Google script failed to load');
    };

    document.body.appendChild(script);
  });
}
}
