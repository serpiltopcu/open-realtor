import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalService } from '@open-realtors/shared/services/modal';
import { UserService, LoginService } from '@open-realtors/login/data-access';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent   implements AfterViewInit, OnInit{
  isVisible = false;
  isBackdropVisible = false; // Track backdrop visibility
  loginForm!: FormGroup;
  private modalSubscription!: Subscription;
  private backdropSubscription!: Subscription;

  constructor(
    private modalService: ModalService,
    private fb: FormBuilder,
    private userService: UserService,
    public loginService: LoginService
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      remember: [false],
    });

    this.modalSubscription = this.modalService.modalState$.subscribe(
      (state) => {
        this.isVisible = state;
      }
    );

    this.backdropSubscription = this.modalService.backdropState$.subscribe(
      (state) => {
        this.isBackdropVisible = state;
      }
    );
  }

  ngOnDestroy() {
    // Unsubscribe to avoid memory leaks
    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
    if (this.backdropSubscription) {
      this.backdropSubscription.unsubscribe();
    }
  }
  closeModal() {
    this.modalService.closeModal();
  }

  login() {

    console.log(this.userService.isLoggedIn());
    // const check = this.check.isFormValid(
    //   this.loginForm,
    //   'Please fill all required fields.'
    // );
  //  if (!check) return;
    console.log(this.loginForm.value);
    this.loginService.login(this.loginForm.value);
    this.modalService.closeModal();
  }

  ngAfterViewInit() {
    this.loginService.initializeGoogleSignIn();
  }
}
