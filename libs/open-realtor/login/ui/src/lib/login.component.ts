import { AfterViewInit, Component, OnInit } from '@angular/core';
import { DialogRef } from '@angular/cdk/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService, LoginRequest, LoginService } from '@open-realtor/login/data-access';
import { CheckService } from '@open-realtor/shared/utils/check'; 
import { ActivatedRoute } from '@angular/router';
import { loadingFor } from '@ngneat/loadoff';
import { CookieService } from 'ngx-cookie-service';
import { AlertService } from '@open-realtor/shared/services/alert/src';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent   implements AfterViewInit, OnInit{
  
  loginForm!: FormGroup;
  returnUrl: string | null = null;
  loader = loadingFor('validate', 'login');

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    public loginService: LoginService,
    private dialogRef: DialogRef<LoginComponent>,
    public route: ActivatedRoute,    
    private check: CheckService,
    private cookieService: CookieService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.authService.clear();
    this.loginFormInit();

  }

  loginFormInit() {
    this.loginForm = this.fb.group({
      email: [null, Validators.required],
      password: [null, Validators.required],
      remember:[false]
    });
  }

  close() {
    this.dialogRef.close();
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
    .pipe(this.loader.validate.track())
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

  ngAfterViewInit() {
    this.loginService.initializeGoogleSignIn();

    this.loginService.loginSuccess$.subscribe(response => {
      console.log('Login başarılı:', response);
      this.close()
    });
  }
}
