import { AfterViewInit, Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  Validators,
  AbstractControl,
  FormGroup,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogRef } from '@angular/cdk/dialog';
import { loadingFor } from '@ngneat/loadoff';
import {
  AuthService,
  LoginRequest,
  LoginService,
  LoginWithProviderRequest,
  ProviderTypeKeyModel,
  RegisterRequest,
} from '@open-realtor/login/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import {
  FacebookClientLoaderService,
  GoogleClientLoaderService,
} from '@shared/common-methods';
import { jwtDecode } from 'jwt-decode';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styles: [
    `
      ::ng-deep #google-button * {
        border: none !important;
        box-shadow: none !important;
      }
    `,
  ],
})
export class LoginComponent implements AfterViewInit {
  loginForm!: any;
  registerForm!: any;

  isEyeSlashActiveForConfirm = false;
  isEyeSlashActiveForLoginPassword = false;
  isEyeSlashActiveForPassword = false;
  loader = loadingFor('register', 'login', 'forgot', 'facebook', 'gmail');
  activeTab: 'login' | 'signup' | 'forgot' = 'login';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private dialogRef: DialogRef,
    private router: Router,
    public route: ActivatedRoute,
    public loginService: LoginService,
    private alertService: AlertService,
    private googleClientLoaderService: GoogleClientLoaderService,
    public facebookClientLoaderService: FacebookClientLoaderService
  ) {
    this.authService.clear();
    this.loginFormInit();
    this.registerFormInit();
  }

  ngAfterViewInit(): void {
    this.googleClientLoaderService
      .load()
      .then(() => {
        this.initializeGoogleSignIn();
      })
      .catch((err) => {
        console.error(err);
      });
  }
  private googleCbFired = false;
  private popupWatchdog?: any;

  googleSignIn() {
    this.isLoading = true;
    this.googleCbFired = false;

    const onFocus = () => {
      setTimeout(() => {
        if (!this.googleCbFired) this.isLoading = false;
        window.removeEventListener('focus', onFocus);
        if (this.popupWatchdog) clearTimeout(this.popupWatchdog);
      }, 500);
    };
    window.addEventListener('focus', onFocus);

    this.popupWatchdog = setTimeout(() => {
      if (!this.googleCbFired) this.isLoading = false;
      window.removeEventListener('focus', onFocus);
    }, 30000);

    this.initializeGoogleSignIn();
  }

  initializeGoogleSignIn() {
    // @ts-ignore
    google.accounts.id.initialize({
      client_id: this.loginService.clientId,
      callback: (response: any) => {
        const decoded: any = jwtDecode(response.credential);
        let model: LoginWithProviderRequest = {
          Code: response.credential,
          Type: ProviderTypeKeyModel.Gmail,
        };

        this.loginService
          .loginWithProvider(model)
          .pipe(this.loader.gmail.track())
          .subscribe((response) => {
            this.isLoading = false;
            if (response.Success) {
              this.authService.setCookies(response.Result);
              this.dialogRef.close('success');
            } else {
              this.alertService.open({
                message: response.ResultText,
                type: 'danger',
              });
            }
          });
      },
    });
    // @ts-ignore
    google.accounts.id.renderButton(document.getElementById('google-button'), {
      size: 'large',
    });
  }

  registerFormInit() {
    this.registerForm = this.fb.group(
      {
        name: [null, Validators.required],
        email: [null, [Validators.required, Validators.email]],
        phoneNumber: [null, [Validators.required]],
        password: [
          null,
          [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/),
          ],
        ],
        confirmPassword: [null, Validators.required],
        rememberRegister: [true, Validators.required],
      },
      { validator: this.passwordMatchValidator }
    );
  }

  loginFormInit() {
    this.loginForm = this.fb.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, Validators.required],
      remember: [false],
    });
  }

  get passwordWarnings(): string[] {
    const v: string = this.registerForm.get('password')?.value || '';
    const list: string[] = [];
    if (!v) return list; // don't warn when empty
    if (v.length < 6)
      list.push('Consider 6+ characters for stronger security.');
    if (!/[A-Z]/.test(v)) list.push('Add at least one uppercase letter.');
    if (!/\d/.test(v)) list.push('Add at least one digit.');
    return list;
  }

  toggleIcon(type: string): void {
    if (type === 'LoginPassword') {
      this.isEyeSlashActiveForLoginPassword =
        !this.isEyeSlashActiveForLoginPassword;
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

  get cp() {
    return this.registerForm.get('confirmPassword');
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

    this.loginService
      .login(user)
      .pipe(this.loader.login.track())
      .subscribe((response) => {
        if (response.Success) {
          this.authService.setCookies(response.Result);
          this.dialogRef.close('success');
          const returnUrl =
            this.route.snapshot.queryParamMap.get('returnUrl') || '';

          if (returnUrl != '') this.router.navigateByUrl(returnUrl);
        } else {
          this.alertService.open({
            message: response.ResultText,
            type: 'danger',
          });
        }
      });
  }

  facebook() {
    this.facebookClientLoaderService
      .login()
      .pipe(this.loader.facebook.track())
      .subscribe();
  }

  register(): void {
    if (this.registerForm.invalid) {
      this.markFormFieldsInvalid(this.registerForm);
      return;
    }

    if (!this.registerForm.value.rememberRegister) {
      this.registerForm.controls['registerForm'].markAsTouched();
    }

    const user: RegisterRequest = {
      name: this.registerForm.value.name,
      email: this.registerForm.value.email,
      password: this.registerForm.value.password,
    };

    if (user.password?.length < 6) {
      this.registerForm.get('confirmPassword')?.setErrors({ minlength: true });
      return;
    }
    this.loginService
      .register(user)
      .pipe(this.loader.register.track())
      .subscribe((response) => {
        if (response.Success) {
          this.authService.setCookies(response.Result);
          this.dialogRef.close('success');
        } else {
          this.alertService.open({
            message: response.ResultText,
            type: 'danger',
          });
        }
      });
  }

  markFormFieldsInvalid(form: any): void {
    Object.keys(form.controls).forEach((field) => {
      const control = form.get(field);
      if (control && control.invalid) {
        control.markAsTouched();
        control.setErrors({ ...control.errors, invalid: true });
      }
    });
  }
}
