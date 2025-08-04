import { DialogRef } from '@angular/cdk/dialog';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormService } from '@open-realtor/form/data-access';
import { AuthService } from '@open-realtor/open-realtor/login/data-access/src';
import { FirebaseService } from '@open-realtor/shared/common-methods/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Component({
  selector: 'app-phone-verification',
  templateUrl: './phone-verification.component.html'
})
export class PhoneVerificationComponent implements OnInit {
  phoneForm!: FormGroup;
  isSentSms: boolean = false;
  resendDisabled = false;
  countdown = 0;
  countdownInterval: any;
  submitted = false;
  phoneNumber: string | null = null;

  constructor(private fb: FormBuilder,
    private dialogRef: DialogRef,
    private authService: AuthService,
    private formService: FormService,
    private firebaseService: FirebaseService,
    public alertService: AlertService) { }

  ngOnInit(): void {
    this.firebaseService.initRecaptcha();
    this.phoneForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
    this.phoneNumber = this.authService.getPhoneNumber();
    if (this.phoneNumber)
      this.sendVerificationCode();
  }

  closeDialog(): void { this.dialogRef.close() }


  async verify() {
    if (this.phoneForm.get('code')?.valid) {

      const { code } = this.phoneForm.value;

      let isVerified = await this.firebaseService.verifyCode(code);
      if (isVerified) {
        this.formService.addPhoneVerification({ PhoneNumber: this.phoneNumber! }).subscribe((res) => {
          this.alertService.open({
            message: `Verification success!`,
            type: 'success',
          });
          this.dialogRef.close('success');
        })
      } else {
        this.alertService.open({
          message: `Verification failed!`,
          type: 'warning',
        });
      }
    }
  }

  formatUSPhone(): string {
    if (this.phoneNumber === null)
      return '';

    const digits = this.phoneNumber.replace(/\D/g, "");
    let countryCode = "+1";
    let mainNumber = digits;
    if (digits.startsWith("1") && digits.length === 11) {
      countryCode = "+1 ";
      mainNumber = digits.slice(1);
    }
    const match = mainNumber.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (!match) return this.phoneNumber;

    const area = match[1];
    const prefix = match[2];
    const line = match[3];

    return `${countryCode}(${area}) ${prefix}-${line}`;
  }

  startCountdown(seconds: number): void {
    this.resendDisabled = true;
    this.countdown = seconds;

    clearInterval(this.countdownInterval);

    this.countdownInterval = setInterval(() => {
      this.countdown--;

      if (this.countdown <= 0) {
        clearInterval(this.countdownInterval);
        this.resendDisabled = false;
      }
    }, 1000);
  }

  sendVerificationCode() {
    this.submitted = true;
    if (!this.resendDisabled) {

      const phone = this.phoneNumber;

      if (phone) {
        this.firebaseService.sendVerificationCode(phone);
        console.log('Resending code to', phone);
        this.isSentSms = true;
      }
      this.startCountdown(120);
    }
  }
}
