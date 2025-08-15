import { ErrorHandler, Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { isError, isHttpError } from './error-types';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(private injector: Injector) {}

  handleError(error: any): void {
    console.log(error);
    const router = this.injector.get(Router);
    if (isHttpError(error)) {
      console.log('HTTP hatası:', error.status, error.message);
      router.navigate(['/error'], {
        state: { fromApp: true },
      });
    } else if (isError(error)) {
      console.log('Genel JS hatası:', error.message);
    } else {
      console.log('Bilinmeyen hata:', error);
      router.navigate(['/error'], {
        state: { fromApp: true },
      });
    }
  }
}
