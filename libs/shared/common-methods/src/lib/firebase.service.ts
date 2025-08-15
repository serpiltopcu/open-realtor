import { Injectable } from '@angular/core';
import {
  Auth, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult
} from '@angular/fire/auth';

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private recaptcha: RecaptchaVerifier | null = null;
  private recaptchaRendered = false;
  private confirmation?: ConfirmationResult;

  constructor(private auth: Auth) {}

  async initRecaptcha(containerId: string): Promise<void> {
    const el = document.getElementById(containerId);
    if (!el) throw new Error(`reCAPTCHA container not found: #${containerId}`);

    if (this.recaptcha && this.recaptchaRendered) return;

    el.innerHTML = '';
    if (this.recaptcha) {
      try { (this.recaptcha as any).clear?.(); } catch {}
      this.recaptcha = null;
      this.recaptchaRendered = false;
    }

    this.recaptcha = new RecaptchaVerifier(
      containerId,
      {
        size: 'normal',         
        theme: 'light',         
        tabindex: 0,
        callback: () => {
        },
        'expired-callback': () => {
          this.resetRecaptcha(containerId).catch(() => {});
        },
      },
      this.auth
    );

    await this.recaptcha.render();
    this.recaptchaRendered = true;
  }

  destroyRecaptcha(containerId: string): void {
    if (this.recaptcha) {
      try { (this.recaptcha as any).clear?.(); } catch {}
      this.recaptcha = null;
      this.recaptchaRendered = false;
    }
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = '';
  }

  private async resetRecaptcha(containerId: string): Promise<void> {
    this.destroyRecaptcha(containerId);
    await this.initRecaptcha(containerId);
  }

  async sendVerificationCode(e164Phone: string): Promise<boolean> {
    if (!this.recaptcha) {
      console.error('Recaptcha is not initialized.');
      return false;
    }
    try {
      this.confirmation = await signInWithPhoneNumber(this.auth, e164Phone, this.recaptcha);
      return true;
    } catch (err) {
      console.error('SMS send failed', err);
      return false;
    }
  }

  async verifyCode(code: string): Promise<boolean> {
    if (!this.confirmation) return false;
    try {
      await this.confirmation.confirm(code);
      return true;
    } catch (err) {
      console.error('Verification failed', err);
      return false;
    }
  }
}
