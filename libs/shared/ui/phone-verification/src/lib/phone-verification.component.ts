import { DialogRef } from '@angular/cdk/dialog';
import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormService } from '@open-realtor/form/data-access';
import { AuthService } from '@open-realtor/open-realtor/login/data-access/src';
import { FirebaseService } from '@open-realtor/shared/common-methods/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Component({
  selector: 'app-phone-verification',
  templateUrl: './phone-verification.component.html',
})
export class PhoneVerificationComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  phoneForm!: FormGroup;
  isSentSms = false;
  resendDisabled = false;
  countdown = 0;
  countdownInterval: any;
  phoneNumber: string | null = null;

  recaptchaId = `recaptcha-${Date.now()}`;
  recaptchaReady = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: DialogRef,
    private authService: AuthService,
    private formService: FormService,
    private firebaseService: FirebaseService,
    public alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.phoneNumber = this.authService.getPhoneNumber();

    this.phoneForm = this.fb.group({
      phoneNumber: [
        this.phoneNumber ? `(${this.phoneNumber.slice(0, 3)}) ***-${this.phoneNumber.slice(3)}` : '',
        [Validators.required],
      ],
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });
  }

  async ngAfterViewInit(): Promise<void> {
    await this.firebaseService.initRecaptcha(this.recaptchaId);
    this.recaptchaReady = true;

    if (this.phoneNumber) this.sendVerificationCode();
  }

  ngOnDestroy(): void {
    clearInterval(this.countdownInterval);
    this.firebaseService.destroyRecaptcha(this.recaptchaId);
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  sendVerificationCode(): void {
    if (this.resendDisabled || !this.recaptchaReady) return;
    this.phoneNumber =
      this.phoneNumber ?? this.phoneForm.get('phoneNumber')?.value;

    const raw = this.phoneNumber!;
    const phone = this.toE164US(raw);
    if (!phone) return;

    this.firebaseService.sendVerificationCode(phone).then((success) => {
      if (success) {
        this.isSentSms = true;
        this.startCountdown(120);
        this.alertService.open({
          message: 'Verification code sent successfully.',
          type: 'success',
        });
      } else {
        this.isSentSms = false;
        this.phoneNumber = null;
        this.alertService.open({
          message:
            'Failed to send the verification code. Please try again later.',
          type: 'danger',
        });
      }
    });
  }

  async verify(): Promise<void> {
    if (!this.phoneForm.get('code')?.valid) return;
    const ok = await this.firebaseService.verifyCode(this.phoneForm.value.code);
    if (ok) {
      this.formService
        .addPhoneVerification({ PhoneNumber: this.phoneNumber! })
        .subscribe(() => {
          this.alertService.open({
            message: 'Verification successful!',
            type: 'success',
          });
          this.dialogRef.close('success');
        });
    } else {
      this.alertService.open({
        message: 'Verification failed! Please check the code and try again.',
        type: 'warning',
      });
    }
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

  toE164US(input: string): string {
    if (!input) return '';
    const digits = input.replace(/\D+/g, '');
    if (input.trim().startsWith('+')) return `+${digits}`;
    if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
    if (digits.length === 10) return `+1${digits}`;
    return `+${digits}`;
  }

  formatUSPhone(): string {
    if (this.phoneNumber === null) return '';

    const digits = this.phoneNumber.replace(/\D/g, '');
    let countryCode = '+1';
    let mainNumber = digits;
    if (digits.startsWith('1') && digits.length === 11) {
      countryCode = '+1 ';
      mainNumber = digits.slice(1);
    }
    const match = mainNumber.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (!match) return this.phoneNumber;

    const area = match[1];
    const prefix = match[2];
    const line = match[3];

    return `${countryCode}(${area}) ${prefix}-${line}`;
  }
}
