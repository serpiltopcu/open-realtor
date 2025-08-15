import { DialogRef } from '@angular/cdk/dialog';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { loadingFor } from '@ngneat/loadoff';
import { LoginService } from '@open-realtor/login/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Component({
    selector: 'app-forgot-password',
    templateUrl: './forgot-password.component.html',
    styles: [`.btn-group .btn.active {
  background-color: black;
  color: #fff;
}`]
})
export class ForgotPasswordComponent {

    forgotForm: FormGroup;
    isSubmitting = false;
    loader = loadingFor('forgot');
    constructor(private fb: FormBuilder,
        private dialogRef: DialogRef,
        private alertService: AlertService,
        public loginService: LoginService
    ) {
        this.forgotForm = this.fb.group({
            type: ['email'], // default email
            email: ['', [Validators.email]],
            phoneNumber: ['', [Validators.pattern(/^\d{10,15}$/)]]
        });
    }

    get f() { return this.forgotForm.controls; }

    onTypeChange(type: 'email' | 'phone') {
        this.forgotForm.get('type')?.setValue(type);

        const emailCtrl = this.forgotForm.get('email');
        const phoneCtrl = this.forgotForm.get('phoneNumber');

        if (type === 'email') {
            emailCtrl?.setValidators([Validators.required, Validators.email]);
            phoneCtrl?.clearValidators(); 
        } else {
            phoneCtrl?.setValidators([Validators.required, Validators.pattern(/^\d{10,15}$/)]);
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

        this.isSubmitting = true;
        let payload: any = {};
        if (this.forgotForm.value.type === 'email') {
            payload = { email: this.forgotForm.value.email };
        } else {
            payload = { phoneNumber: this.forgotForm.value.phoneNumber };
        }

        payload.type = this.forgotForm.value.type;

        this.loginService.sendPasswordReset(payload).subscribe((res) => {
            if (res.Success) {
                if (this.forgotForm.value.type === 'email') {
                    this.alertService.open({
                        message: 'A verification code has been sent to your email address. Check your inbox (and spam folder) to proceed.',
                        type: 'success',
                    });
                } else {
                    this.alertService.open({
                        message: 'Password reset link sent to your phone number.',
                        type: 'success',
                    });
                }

                this.dialogRef.close();
            } else {
                this.alertService.open({
                    message: res.ResultText,
                    type: 'danger',
                });
            }
        });
    }
}
