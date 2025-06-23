
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert';
import { ContactUsService } from '@open-realtor/contact-us/data-access';
@Component({
  selector: 'app-contact',
  templateUrl: './contact-us.component.html'
})
export class ContactUsComponent {
  form: any;
  IsSuccess: boolean = false;
  constructor(
    private fb: FormBuilder,
    private contactUsService: ContactUsService,
    public alertService: AlertService
  ) {
    this.form = this.fb.group({
      Name: ['', Validators.required],
      Email: ['', [Validators.required, Validators.email]],
      Message: ['', Validators.required]
    });
  }

  submitForm() {

    if (!this.form.valid) {
      if (this.form.controls.Name.invalid) {
        this.form.get('Name')?.setErrors({ invalid: true });
      }

      if (this.form.controls.Email.invalid) {
        if (this.form.controls.Email.hasError('email')) {
          this.form.get('Email')?.setErrors({
            invalid: true, email: true
          });
        } else {
          this.form.get('Email')?.setErrors({ invalid: true });
        }
      }

      if (this.form.controls.Message.invalid) {
        this.form.get('Message')?.setErrors({ invalid: true });
      }
      return;
    }

    this.contactUsService.addContactMessage({
      Name: this.form.get('Name')?.value,
      Email: this.form.get('Email')?.value,
      Message: this.form.get('Message')?.value
    }).subscribe((res) => {
      if (res.Success) {
        this.IsSuccess = true;
        this.form.reset();
      } else {
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    })
  }
}