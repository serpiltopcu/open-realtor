import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
 import { ResetPasswordService } from '@open-realtor/reset-password/data-access';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {
  resetForm!: FormGroup;
  token!: string | null;
  submitted = false;
  loading = false;
  statusMessage = '';
  success = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private resetPasswordService: ResetPasswordService
  ) { }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');

    if (!this.token) {
      this.statusMessage = '❌ Invalid reset link.';
      return;
    }

    this.checkToken();

    this.resetForm = this.fb.group({
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/) // en az 1 büyük harf ve 1 rakam
      ]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordsMatchValidator });
  }

  checkToken() {
    if (!this.token) {
      this.statusMessage = '❌ Invalid reset link.';
      return;
    }
    const model = {
      token: this.token
    };
    this.resetPasswordService.checkToken(model).subscribe((res: any) => {
      if (!res.Success) {
        this.statusMessage = '❌ Invalid reset link.';
        return;
      }
    });
  }

  private passwordsMatchValidator(group: FormGroup) {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { mismatch: true };
  }

  get f() { return this.resetForm.controls; }

  onSubmit(): void {
    this.submitted = true;

    if (this.resetForm.invalid || !this.token) return;

    this.loading = true;
    this.statusMessage = '';

    const request = {
      token: this.token,
      password: this.resetForm.value.password
    };

    this.resetPasswordService.resetPassword(request).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.Success) {
          this.success = true;
          this.statusMessage = '✅ Your password has been successfully reset!';
          setTimeout(() => {
            this.router.navigate(['/#']); 
          }, 2000);
        } else {
          this.statusMessage = '❌ Failed to reset password. Link may have expired.';
        }
      },
      error: () => {
        this.loading = false;
        this.statusMessage = '⚠️ An unexpected error occurred. Please try again.';
      }
    });
  }
}
