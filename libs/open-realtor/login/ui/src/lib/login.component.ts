import { AfterViewInit, Component, OnInit } from '@angular/core';
import { DialogRef } from '@angular/cdk/dialog';
import { AbstractControl, EmailValidator, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService, LoginRequest, LoginService, RegisterRequest } from '@open-realtor/login/data-access';
import { CheckService } from '@open-realtor/shared/utils/check'; 
import { ActivatedRoute } from '@angular/router';
import { loadingFor } from '@ngneat/loadoff';
import { CookieService } from 'ngx-cookie-service';
import { AlertService } from '@open-realtor/shared/services/alert/src';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent   implements AfterViewInit{
  
  loginForm!: FormGroup;
  registerForm!: FormGroup;
  returnUrl: string | null = null;
  isEyeSlashActive = false;
  loader = loadingFor('register', 'login');

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    public loginService: LoginService,
    private dialogRef: DialogRef<LoginComponent>,
    public route: ActivatedRoute,    
    private check: CheckService,
    private alertService: AlertService
  ) {
    this.authService.clear();
    this.loginFormInit();
    this.registerFormInit();
  }


  loginFormInit() {
    this.loginForm = this.fb.group({
      email: [null, Validators.required],
      password: [null, Validators.required],
      remember:[false]
    });
  }

  toggleIcon() {
  this.isEyeSlashActive = !this.isEyeSlashActive;
}

  registerFormInit() {
    this.registerForm = this.fb.group({
      name: [null, Validators.required],
      email: [null, Validators.required],
      password: [null, [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/),
      ]
    ],
      confirmPassword: [null, Validators.required]
    }, { validator: this.passwordMatchValidator });
  }

  close() {
    this.dialogRef.close();
  }

  passwordMatchValidator(form: AbstractControl) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
  
    if (password !== confirmPassword) {
      form.get('confirmPassword')?.setErrors({ mismatch: true });
    }   
    return null;
  }
  
  login() {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const check = this.check.isFormValid(
      this.loginForm,
      'login.loginFormWarning'
    );
    if (!check) return;
    const user = {
      email: this.loginForm.controls['email'].value,
      password: this.loginForm.controls['password'].value,
    } as LoginRequest;

    this.loginService
    .login(user)
    .pipe(this.loader.login.track())
    .subscribe((response) => {
      if (response.Success === true) {
        this.authService.setCookies(response.Result);
        
        let url = '';
        if (this.returnUrl !== null) {
          url = this.returnUrl;
        } else {
          url = window.location.origin;
        }

        this.close()
      } else {
        this.alertService.open({
          message: 'Wrong username or password!',
          type: 'danger',
        });
      }
    });
  }

  register() {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const check = this.check.isFormValid(
      this.registerForm,
      'login.registerFormWarning'
    );
    if (!check) return;

    const user = {
      name: this.registerForm.controls['name'].value,
      email: this.registerForm.controls['email'].value,
      password: this.registerForm.controls['password'].value,
    } as RegisterRequest;

    if(user.password.length<6){
      this.registerForm.get('confirmPassword')?.setErrors({ minlength: true});
      return;
    }

    this.loginService
    .register(user)
    .pipe(this.loader.login.track())
    .subscribe((response) => {
      if (response.Success === true) {
        this.authService.setCookies(response.Result);
        
        let url = '';
        if (this.returnUrl !== null) {
          url = this.returnUrl;
        } else {
          url = window.location.origin;
        }

        this.close()
      } else {
        this.alertService.open({
          message: response.ResultText,
          type: 'danger',
        });
      }
    });
  }

  ngAfterViewInit() {
    this.loginService.initializeGoogleSignIn();

    this.loginService.loginSuccess$.subscribe(response => {
      console.log('Login başarılı:', response);
      this.close()
    });
  }
}
