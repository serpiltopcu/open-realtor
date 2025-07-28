import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { EnvironmentUrlService } from '@open-realtor/shared/environments/src';

@Injectable({ providedIn: 'root' })
export class GoogleMapsLoaderService {
  private isLoaded = false;
  private loadPromise: Promise<void> | null = null;

  constructor(@Inject(DOCUMENT) private document: Document,
private environmentUrlService: EnvironmentUrlService) {}

  load(): Promise<void> {
    if (this.isLoaded) return Promise.resolve();

    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = new Promise((resolve) => {
      const script = this.document.createElement('script');
      script.src = 'https://maps.googleapis.com/maps/api/js?key='+this.environmentUrlService.getGoogleMapsKey()+'&libraries=places';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        this.isLoaded = true;
        resolve();
      };
      this.document.body.appendChild(script);
    });

    return this.loadPromise;
  }
}
