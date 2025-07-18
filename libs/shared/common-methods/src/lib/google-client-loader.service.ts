import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class GoogleClientLoaderService {
  load(): Promise<void> {
  return new Promise((resolve, reject) => {
    const scriptId = '198665873069-uo86qr3b69vvqtr5nnf3cgl0s6jr7upl.apps.googleusercontent.com';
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
