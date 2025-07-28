import { Injectable } from '@angular/core';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, Auth } from '@angular/fire/auth';
import { getApp } from 'firebase/app';
import { Analytics, getAnalytics, logEvent } from 'firebase/analytics';

@Injectable({ providedIn: 'root' })

export class FirebaseService {
  confirmationResult!: ConfirmationResult;
  appVerifier!: RecaptchaVerifier;
  analytics: Analytics;

  constructor(private auth: Auth  ) {
    this.analytics = getAnalytics(getApp());
  }

  initRecaptcha(containerId: string = 'recaptcha-container') {
    const auth = getAuth();

    if (!this.appVerifier) {
      this.appVerifier = new RecaptchaVerifier(containerId, {
        size: 'invisible'
      }, auth);
      this.appVerifier.render(); 
    }
  }


  sendVerificationCode(phoneNumber: string) {
    debugger;
    let formattedPhoneNumber = '+1' + phoneNumber;
    signInWithPhoneNumber(this.auth, formattedPhoneNumber, this.appVerifier)
      .then((confirmationResult) => {
        this.confirmationResult = confirmationResult;
        console.log('Code sent!');
        logEvent(this.analytics, 'sms_code_sent', {
          phone: formattedPhoneNumber, 
        });
      })
      .catch((error) => {
        console.error('SMS send failed', error);
      });
  }

  async verifyCode(code: string): Promise<boolean> {
    try {
      const result = await this.confirmationResult.confirm(code);
      console.log('Phone verified', result.user);
      return true;
    } catch (error) {
      console.error('Code verification failed', error);
      return false;
    }
  }

}
