import { AfterViewInit, Component } from '@angular/core';
import { FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DialogRef } from '@angular/cdk/dialog';
import { loadingFor } from '@ngneat/loadoff';

import {
  AuthService,
  LoginRequest,
  LoginService,
  RegisterRequest
} from '@open-realtor/login/data-access';

import { CheckService } from '@open-realtor/shared/utils/check';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent implements AfterViewInit {

  loginForm!: any;
  registerForm!: any;
  returnUrl: string | null = null;
  isEyeSlashActiveForConfirm = false;
  isEyeSlashActiveForLoginPassword = false;
  isEyeSlashActiveForPassword = false;
  loader = loadingFor('register', 'login');

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    public loginService: LoginService,
    private dialogRef: DialogRef<LoginComponent>,
    public route: ActivatedRoute,
    private alertService: AlertService
  ) {
    this.authService.clear();
    this.loginFormInit();
    this.registerFormInit();
  }

  ngAfterViewInit(): void {
    this.loginService.initializeGoogleSignIn();
    this.loginService.loginSuccess$.subscribe(() => this.close());
  }

  registerFormInit() {
    this.registerForm = this.fb.group({
      name: [null, Validators.required],
      email: [null, [Validators.required, Validators.email]],
      password: [null, [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/),
      ]
      ],
      confirmPassword: [null, Validators.required]
    }, { validator: this.passwordMatchValidator });
  }

  loginFormInit() {
    this.loginForm = this.fb.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, Validators.required],
      remember: [false]
    });
  }

  toggleIcon(type: string): void {
    if (type === 'LoginPassword') {
      this.isEyeSlashActiveForLoginPassword = !this.isEyeSlashActiveForLoginPassword;
    } else if (type === 'ConfirmPassword') {
      this.isEyeSlashActiveForConfirm = !this.isEyeSlashActiveForConfirm;
    } else if (type === 'Password') {
      this.isEyeSlashActiveForPassword = !this.isEyeSlashActiveForPassword;
    }
  }

  close(): void {
    this.dialogRef.close();
  }

  goToSignupTab(): void {
    const signupTab = document.querySelector('[data-bs-target="#fc2"]') as HTMLElement;
    signupTab?.click();
  }

  goToLoginTab(): void {
    const loginTab = document.querySelector('[data-bs-target="#fc1"]') as HTMLElement;
    loginTab?.click();
  }

  passwordMatchValidator(form: AbstractControl): null {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      form.get('confirmPassword')?.setErrors({ mismatch: true });
    }
    return null;
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.markFormFieldsInvalid(this.loginForm);
      return;
    }

    const user = {
      email: this.loginForm.controls['email'].value,
      password: this.loginForm.controls['password'].value,
    } as LoginRequest;

    this.loginService.login(user).pipe(this.loader.login.track()).subscribe(response => {
      if (response.Success) {
        this.authService.setCookies(response.Result);
        this.close();
      } else {
        this.alertService.open({ message: 'Wrong username or password!', type: 'danger' });
      }
    });
  }

  register(): void {
    if (this.registerForm.invalid) {
      this.markFormFieldsInvalid(this.registerForm);
      return;
    }

    const user: RegisterRequest = {
      name: this.registerForm.value.name,
      email: this.registerForm.value.email,
      password: this.registerForm.value.password
    };

    if (user.password.length < 6) {
      this.registerForm.get('confirmPassword')?.setErrors({ minlength: true });
      return;
    }

    this.loginService.register(user).pipe(this.loader.login.track()).subscribe(response => {
      if (response.Success) {
        this.authService.setCookies(response.Result);
        this.close();
      } else {
        this.alertService.open({ message: response.ResultText, type: 'danger' });
      }
    });
  }

  private markFormFieldsInvalid(form: any): void {
    Object.keys(form.controls).forEach(field => {
      const control = form.get(field);
      if (control && control.invalid) {
        control.markAsTouched();
        control.setErrors({ ...control.errors, invalid: true });
      }
    });
  }
} 
