import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ResetPasswordService } from '@open-realtor/reset-password/data-access';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
})
export class ResetPasswordComponent implements OnInit {
  resetForm!: FormGroup;
  token!: string | null;
  submitted = false;
  loading = false;
  statusMessage = '';
  success = false;
  isValidToken = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private resetPasswordService: ResetPasswordService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');

    this.resetForm = this.fb.group(
      {
        password: [
          null,
          [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/),
          ],
        ],
        confirmPassword: [null, Validators.required],
      },
      { validators: this.passwordsMatchValidator }
    );

    if (!this.token) {
      this.statusMessage = '❌ Invalid reset link.';
      return;
    }

    this.checkToken();

    this.resetForm.get('password')?.valueChanges.subscribe(() => {
      this.resetForm.updateValueAndValidity({
        onlySelf: false,
        emitEvent: false,
      });
    });
    this.resetForm.get('confirmPassword')?.valueChanges.subscribe(() => {
      this.resetForm.updateValueAndValidity({
        onlySelf: false,
        emitEvent: false,
      });
    });
  }

  checkToken() {
    this.loading = true;
    this.isValidToken = false;
    this.statusMessage = '';

    if (!this.token) {
      this.loading = false;
      this.statusMessage = '❌ Invalid reset link.';
      return;
    }

    const model = { token: this.token };

    this.resetPasswordService.checkResetPasswordToken(model).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (!res.Success) {
          this.statusMessage = '❌ Invalid reset link.';
          this.isValidToken = false;
          return;
        }
        this.isValidToken = true;
      },
      error: () => {
        this.loading = false;
        this.statusMessage = '❌ Something went wrong.';
        this.isValidToken = false;
      },
    });
  }

  private passwordsMatchValidator(group: FormGroup) {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { mismatch: true };
  }

  get f() {
    return this.resetForm.controls;
  }

  get passwordWarnings(): string[] {
    const v: string = this.resetForm.get('password')?.value || '';
    const list: string[] = [];
    if (!v) return list; 
    if (v.length < 6)
      list.push('Consider 6+ characters for stronger security.');
    if (!/[A-Z]/.test(v)) list.push('Add at least one uppercase letter.');
    if (!/\d/.test(v)) list.push('Add at least one digit.');
    return list;
  }

  onSubmit(): void {
    this.submitted = true;
    this.resetForm.markAllAsTouched();
    this.resetForm.updateValueAndValidity({ onlySelf: false, emitEvent: true });

    if (this.resetForm.invalid) {
      return;
    }

    this.loading = true;
    this.statusMessage = '';
    this.success = false;

    const request = {
      token: this.token,
      password: this.resetForm.value.password,
    };

    this.resetPasswordService.resetPassword(request).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.Success) {
          this.success = true;
          this.statusMessage = '✅ Your password has been successfully reset!';
        } else {
          this.success = false;
          this.statusMessage =
            '❌ Failed to reset password. Link may have expired.';
        }
      },
      error: () => {
        this.loading = false;
        this.success = false;
        this.statusMessage =
          '⚠️ An unexpected error occurred. Please try again.';
      },
    });
  }
}
