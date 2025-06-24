import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert';
import { ProfileService } from '@open-realtor/open-realtor/profile/data-access/src';
import { loadingFor } from '@ngneat/loadoff';

@Component({
    selector: 'app-update-password',
    templateUrl: './change-password.component.html',
})
export class DashboardChangePasswordComponent {

    passwordForm: any;
    loader = loadingFor('update');
    constructor(
        private fb: FormBuilder,
        public alertService: AlertService,
        private profileService: ProfileService,

    ) {
        this.passwordForm = this.fb.group({
            CurrentPassword: ['', Validators.required],
            NewPassword: [
                '',
                [
                    Validators.required,
                    Validators.minLength(8),
                    Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/),
                ],
            ],
            ConfirmPassword: ['', Validators.required],
        },
            {
                validators: this.passwordsMatchValidator
            });
    }


    passwordsMatchValidator(form: AbstractControl) {
        const newPassword = form.get('NewPassword')?.value;
        const confirmPassword = form.get('ConfirmPassword')?.value;
        const currentPassword = form.get('CurrentPassword')?.value;

        if (newPassword && confirmPassword && newPassword !== confirmPassword) {
            form.get('ConfirmPassword')?.setErrors({ mismatch: true });
        } else {
            form.get('ConfirmPassword')?.setErrors(null);
        }

        if (currentPassword && newPassword && currentPassword === newPassword) {
            form.get('NewPassword')?.setErrors({ sameAsOld: true });
        }

        return null;
    }

    get currentPassword() {
        return this.passwordForm.get('CurrentPassword')!;
    }

    get newPassword() {
        return this.passwordForm.get('NewPassword')!;
    }

    get confirmPassword() {
        return this.passwordForm.get('ConfirmPassword')!;
    }

    updatePassword() {
        if (this.passwordForm.valid) {
            this.profileService.changePassword({
                NewPassword: this.newPassword?.value,
                CurrentPassword: this.currentPassword?.value
            }).pipe(this.loader.update.track()).subscribe((res) => {
                if (res.Success) {
                    this.alertService.open({
                        message: "Updated your password",
                        type: 'success',
                    });
                    setTimeout(() => {
                        window.location.href = window.location.origin + '/#/home';
                    }, 4000);
                } else {
                    this.alertService.open({
                        message: res.ResultText,
                        type: 'warning',
                    });
                }
            })
        }
    }
}