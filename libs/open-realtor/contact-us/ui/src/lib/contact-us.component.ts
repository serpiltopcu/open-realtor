import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert';
import { ContactUsService } from '@open-realtor/contact-us/data-access';
import AOS from 'aos';
@Component({
  selector: 'app-contact',
  templateUrl: './contact-us.component.html',
})
export class ContactUsComponent {
  form: any;
  IsSuccess: boolean = false;
  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private fb: FormBuilder,
    private contactUsService: ContactUsService,
    public alertService: AlertService
  ) {
    this.form = this.fb.group({
      Name: ['', Validators.required],
      Email: ['', [Validators.required, Validators.email]],
      Message: ['', Validators.required],
    });
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId))
      AOS.init({ duration: 800, easing: 'ease', once: true, mirror: false });
  }
  
  submitForm() {
    if (!this.form.valid) {
      if (this.form.controls.Name.invalid) {
        this.form.get('Name')?.setErrors({ invalid: true });
      }

      if (this.form.controls.Email.invalid) {
        if (this.form.controls.Email.hasError('email')) {
          this.form.get('Email')?.setErrors({
            invalid: true,
            email: true,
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

    this.contactUsService
      .addContactMessage({
        Name: this.form.get('Name')?.value,
        Email: this.form.get('Email')?.value,
        Message: this.form.get('Message')?.value,
      })
      .subscribe((res) => {
        if (res.Success) {
          this.IsSuccess = true;
          this.form.reset();
        } else {
          this.alertService.open({
            message: res.ResultText,
            type: 'warning',
          });
        }
      });
  }
}
