import { DialogRef } from '@angular/cdk/dialog';
import { AfterViewInit, Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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
import { finalize } from 'rxjs';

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
  loginForm!: FormGroup;
  registerForm!: FormGroup;

  isEyeSlashActiveForConfirm = false;
  isEyeSlashActiveForLoginPassword = false;
  isEyeSlashActiveForPassword = false;
  loader = loadingFor('register', 'login', 'forgot', 'facebook', 'gmail');
  activeTab: 'login' | 'signup' | 'forgot' = 'login';
  isLoading = false;
  popupWatchdog: any;
  private readonly WATCHDOG_TIMEOUT = 10000;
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
        console.error('Google Client Load Error:', err);
      });
  }

  googleSignIn() {
    this.isLoading = true;
    this.popupWatchdog = setTimeout(() => {
      if (this.isLoading) {
        console.warn(
          'Google pop-up zaman aşımına uğradı veya kullanıcı tarafından kapatıldı. Yükleme durumu sıfırlanıyor.'
        );
        this.isLoading = false;
      }
    }, this.WATCHDOG_TIMEOUT);

    const googleButton = document.getElementById('google-button');
    if (googleButton) {
      googleButton.click();
    }
  }

  initializeGoogleSignIn() {
    try {
      // @ts-ignore
      google.accounts.id.initialize({
        client_id: this.loginService.clientId,

        callback: (response: any) => {
          if (this.popupWatchdog) {
            clearTimeout(this.popupWatchdog);
            this.popupWatchdog = null;
          }

          let model: LoginWithProviderRequest = {
            Code: response.credential,
            Type: ProviderTypeKeyModel.Gmail,
          };

          this.loginService
            .loginWithProvider(model)
            .pipe(
              this.loader.gmail.track(),
              finalize(() => {
                this.isLoading = false;
              })
            )
            .subscribe({
              next: (apiResponse) => {
                if (apiResponse.Success) {
                  this.authService.setCookies(apiResponse.Result);
                  this.dialogRef.close('success');
                } else {
                  this.alertService.open({
                    message: apiResponse.ResultText,
                    type: 'danger',
                  });
                }
              },
              error: (err) => {
                this.alertService.open({
                  message: 'A server error occurred during login.',
                  type: 'danger',
                });
              },
            });
        },
      });

      // @ts-ignore
      google.accounts.id.renderButton(
        document.getElementById('google-button'),
        {
          size: 'large',
        }
      );
    } catch (error) {
      console.error('Google Initialization/Render Error:', error);
      if (this.popupWatchdog) {
        clearTimeout(this.popupWatchdog);
        this.popupWatchdog = null;
      }
      this.isLoading = false;
    }
  }

  static passwordMatchValidator(
    form: AbstractControl
  ): ValidationErrors | null {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    if (password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ ...confirmPassword.errors, mismatch: true });
    } else {
      if (confirmPassword.hasError('mismatch')) {
        const errors = { ...confirmPassword.errors };
        delete errors['mismatch'];
        confirmPassword.setErrors(
          Object.keys(errors).length > 0 ? errors : null
        );
      }
    }
    return null;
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
            Validators.minLength(6),
            Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/),
          ],
        ],
        confirmPassword: [null, Validators.required],
        rememberRegister: [true, Validators.required],
      },
      { validator: LoginComponent.passwordMatchValidator }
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
    if (!v) return list;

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

  // cp getter'ı artık FormBuilder'dan sonra kullanılabilir.
  get cp(): AbstractControl | null {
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
      this.registerForm.controls['rememberRegister'].markAsTouched();
      return;
    }

    const user: RegisterRequest = {
      name: this.registerForm.value.name,
      email: this.registerForm.value.email,
      password: this.registerForm.value.password,
    };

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

  markFormFieldsInvalid(form: FormGroup): void {
    Object.keys(form.controls).forEach((field) => {
      const control = form.get(field);
      // AbstractControl'ün bir FormGroup/FormArray olmadığından emin ol
      if (
        control &&
        control.invalid &&
        control instanceof AbstractControl &&
        !(control instanceof FormGroup)
      ) {
        control.markAsTouched();
        control.setErrors({ ...control.errors, invalid: true });
      }
    });
  }
}
