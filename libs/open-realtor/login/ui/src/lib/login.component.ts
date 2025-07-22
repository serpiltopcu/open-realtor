import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, AbstractControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DialogRef } from '@angular/cdk/dialog';
import { loadingFor } from '@ngneat/loadoff';
import {
  AuthService,
  LoginRequest,
  LoginService,
  LoginWithProviderRequest,
  ProviderTypeKeyModel,
  RegisterRequest
} from '@open-realtor/login/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { FacebookClientLoaderService, GoogleClientLoaderService } from '@shared/common-methods';
import { jwtDecode } from 'jwt-decode';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent implements AfterViewInit {

  loginForm!: any;
  registerForm!: any;
  forgotPasswordForm!: FormGroup;

  isEyeSlashActiveForConfirm = false;
  isEyeSlashActiveForLoginPassword = false;
  isEyeSlashActiveForPassword = false;
  loader = loadingFor('register', 'login', 'forgot');
  activeTab: 'login' | 'signup' | 'forgot' = 'login';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    public loginService: LoginService,
    private dialogRef: DialogRef,
    public route: ActivatedRoute,
    private alertService: AlertService,
    private googleClientLoaderService: GoogleClientLoaderService,
    public facebookClientLoaderService: FacebookClientLoaderService
  ) {
    this.authService.clear();
    this.loginFormInit();
    this.registerFormInit();
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngAfterViewInit(): void {
    this.googleClientLoaderService.load().then(() => {
      this.initializeGoogleSignIn();
    }).catch(err => {
      console.error(err);
    });
  }

  initializeGoogleSignIn() {
    // @ts-ignore
    google.accounts.id.initialize({
      client_id: this.loginService.clientId,
      callback: (response: any) => {
        const decoded: any = jwtDecode(response.credential);
        let model: LoginWithProviderRequest = {
          IdToken: decoded.id,
          ProviderTypeKey: ProviderTypeKeyModel.Gmail
        };

        this.loginService.loginWithProvider(model).pipe(this.loader.register.track()).subscribe(response => {
          if (response.Success) {
            this.authService.setCookies(response.Result);
            this.dialogRef.close('success');
          } else {
            this.alertService.open({ message: response.ResultText, type: 'danger' });
          }
        });
      }
    });
    // @ts-ignore
    google.accounts.id.renderButton(
      document.getElementById('google-button'),
      { size: 'large' }
    );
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

  goToLoginTab() {
    this.activeTab = 'login';
  }

  goToSignupTab() {
    this.activeTab = 'signup';
  }

  goToForgotPasswordTab() {
    this.activeTab = 'forgot';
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
        this.dialogRef.close('success');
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

    if (user.password?.length < 6) {
      this.registerForm.get('confirmPassword')?.setErrors({ minlength: true });
      return;
    }
    this.loginService.register(user).pipe(this.loader.register.track()).subscribe(response => {
      if (response.Success) {
        this.authService.setCookies(response.Result);
        this.dialogRef.close('success');
      } else {
        this.alertService.open({ message: response.ResultText, type: 'danger' });
      }
    });
  }

  sendResetLink() {
    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    const email = this.forgotPasswordForm.value.email;

    this.loginService.sendPasswordReset(email).subscribe((res) => {
      if (res.Success) {
        this.alertService.open({
          message: 'Password reset link sent to your email.',
          type: 'success',
        });
        this.dialogRef.close();
      } else {
        this.alertService.open({
          message: res.ResultText,
          type: 'danger',
        });
      }
    });
  }

  markFormFieldsInvalid(form: any): void {
    Object.keys(form.controls).forEach(field => {
      const control = form.get(field);
      if (control && control.invalid) {
        control.markAsTouched();
        control.setErrors({ ...control.errors, invalid: true });
      }
    });
  }
} 