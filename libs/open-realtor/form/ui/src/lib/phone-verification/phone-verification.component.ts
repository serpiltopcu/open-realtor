import { DialogRef } from '@angular/cdk/dialog';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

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
  constructor(private fb: FormBuilder, private dialogRef: DialogRef) { }

  ngOnInit(): void {
    this.phoneForm = this.fb.group({
      phone: ['', [Validators.required,   Validators.pattern(/^\(\d{3}\) \d{3}-\d{4}$/)]],
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  closeDialog(): void { this.dialogRef.close() }


  onSubmit() {
    if (this.phoneForm.get('code')?.valid) {

      const { phone, code } = this.phoneForm.value;
      console.log('Submitted', phone, code);
      this.closeDialog();
    }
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

  resendCode() {
    this.submitted = true;
     if (this.phoneForm.get('phone')?.valid) {

    const phone = this.phoneForm.get('phone')?.value.replace(/\D/g, '');
    if (phone) {
      console.log('Resending code to', phone);
      this.isSentSms = true;
    }
    this.startCountdown(120);
  }
  }

}
