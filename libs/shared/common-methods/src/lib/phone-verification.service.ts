import { Injectable } from '@angular/core';
import { FormService } from '@open-realtor/form/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PhoneVerificationService {
  constructor(private formService: FormService) {}

  /** Telefon doğrulama kontrolü */
  checkPhoneVerification(): Observable<boolean> {
    return new Observable((observer) => {
      this.formService.checkPhoneVerification().subscribe(res => {
        observer.next(res.Success && res.Result);
        observer.complete();
      });
    });
  }
}
