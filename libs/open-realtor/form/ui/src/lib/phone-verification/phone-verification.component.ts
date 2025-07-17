import { DialogRef } from '@angular/cdk/dialog';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormService } from '@open-realtor/form/data-access';
import { FirebaseService } from '@open-realtor/shared/common-methods/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { values } from 'pdf-lib';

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

  constructor(private fb: FormBuilder,
    private dialogRef: DialogRef,
    private formService: FormService,
    private firebaseService: FirebaseService,
    public alertService: AlertService) { }

  ngOnInit(): void {
    this.firebaseService.initRecaptcha();
    this.phoneForm = this.fb.group({
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\(\d{3}\) \d{3}-\d{4}$/)]],
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  closeDialog(): void { this.dialogRef.close() }


  async verify() {
    if (this.phoneForm.get('code')?.valid) {

      const { phoneNumber, code } = this.phoneForm.value;

      let isVerified = await this.firebaseService.verifyCode(code);
      if (isVerified) {
        this.formService.addPhoneVerification({ PhoneNumber: this.getPhoneNumber(phoneNumber) }).subscribe((res) => {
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

  getPhoneNumber(phone: string): string {
    return phone.replace(/\D/g, '');
  }


  startCountdown(seconds: number): void {
    this.resendDisabled = true;
    this.countdown = seconds;

    clearInterval(this.countdownInterval); // varsa temizle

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
    if (this.phoneForm.get('phoneNumber')?.valid && !this.resendDisabled) {

      const phone = this.getPhoneNumber(this.phoneForm.get('phoneNumber')?.value)
      if (phone) {
        this.firebaseService.sendVerificationCode(phone);
        console.log('Resending code to', phone);
        this.isSentSms = true;
      }
      this.startCountdown(10);
    }
  }

}
