import { DialogRef } from '@angular/cdk/dialog';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { loadingFor } from '@ngneat/loadoff';
import { LoginService } from '@open-realtor/login/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { take } from 'rxjs';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styles: [
    `
      .btn-group .btn.active {
        background-color: black;
        color: #fff;
      }
    `,
  ],
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  loader = loadingFor('forgot');
  isLoading = false;
  isSubmitting = false;
  message: string | null = null;

  constructor(
    private fb: FormBuilder,
    private dialogRef: DialogRef,
    private alertService: AlertService,
    public loginService: LoginService
  ) {
    this.forgotForm = this.fb.group({
      type: ['email'],
      email: [null, [Validators.required, Validators.email]],
      phoneNumber: [null, [Validators.pattern(/^\d{10,15}$/)]],
    });
  }

  get f() {
    return this.forgotForm.controls;
  }

  onTypeChange(type: 'email' | 'phone') {
    this.forgotForm.get('type')?.setValue(type);

    const emailCtrl = this.forgotForm.get('email');
    const phoneCtrl = this.forgotForm.get('phoneNumber');

    if (type === 'email') {
      emailCtrl?.setValidators([Validators.required, Validators.email]);
      phoneCtrl?.clearValidators();
    } else {
      phoneCtrl?.setValidators([
        Validators.required,
        Validators.pattern(/^\d{10,15}$/),
      ]);
      emailCtrl?.clearValidators();
    }

    emailCtrl?.updateValueAndValidity();
    phoneCtrl?.updateValueAndValidity();
  }

  sendResetLink() {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    let payload: any = {};
    if (this.forgotForm.value.type === 'email') {
      payload = { email: this.forgotForm.value.email };
    } else {
      payload = { phoneNumber: this.forgotForm.value.phoneNumber };
    }

    payload.type = this.forgotForm.value.type;

    this.loginService
      .sendPasswordReset(payload)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.Success) {
            this.isSubmitting = true; 

            if (this.forgotForm.value.type === 'email') {
              this.message =
                'A verification code has been sent to your email address. Check your inbox (and spam folder) to proceed.';
            } else {
              this.message = 'Password reset link sent to your phone number.';
            }
          } else {
            this.alertService.open({
              message: res.ResultText,
              type: 'danger',
            });
          }
        },
        error: (err) => {
          this.isLoading = false; 
          console.error('Password Reset API Error:', err);
          this.alertService.open({
            message:
              'An unexpected error occurred while processing your request. Please try again later.',
            type: 'danger',
          });
        },
      });
  }
}