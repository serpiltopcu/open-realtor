import { Injectable } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { AlertService } from "@open-realtor/shared/services/alert"; 
import { CustomHttpResponse } from '@open-realtor/shared/http-client';

@Injectable({
  providedIn: 'root',
})
export class CheckService {
  constructor(
    public alertService: AlertService,
  ) {}

  returnResponse<T>(response: CustomHttpResponse<T>) {
    if (response.Success) {
      this.alertService.open({
        message: response.ResultText,
        type: 'success',
      });
    } else {
      this.alertService.open({
        message: response.ResultText,
        type: 'danger',
      });
    }
  }

  isFormValid(form: UntypedFormGroup, translateMessage: string) {
    if (!form.valid) {
      this.alertService.open({
        message: translateMessage,
        type: 'danger',
      });
      form.markAllAsTouched();
      return false;
    }

    return true;
  }
}
