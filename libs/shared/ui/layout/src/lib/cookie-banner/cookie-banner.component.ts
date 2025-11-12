import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { Component, OnInit } from '@angular/core';
import { PrivacyPolicyComponent } from '../privacy-policy/privacy-policy.component';

@Component({
  selector: 'app-cookie-banner',
  templateUrl: './cookie-banner.component.html',
  styles: [
    `
      .cookie-banner {
        position: fixed;
        bottom: 0;
        left: 0;
        width: 100%;
        background-color: #2c2c2c;
        color: #fff;
        padding: 15px;
        font-size: 14px;
        display: flex;
        gap: 12px;
        justify-content: space-between;
        align-items: center;
        z-index: 9999;
      }
      .cookie-banner a {
        color: #f1c40f;
        text-decoration: underline;
        margin-left: 8px;
      }
      .cookie-banner button {
        background-color: #f1c40f;
        color: #000;
        border: none;
        padding: 6px 12px;
        border-radius: 4px;
        cursor: pointer;
      }
.cursor {
  cursor: pointer;
}
      ::ng-deep app-privacy-policy > div:first-of-type {
        display: none;
      }
      ::ng-deep cdk-dialog-container.cdk-dialog-container {
        padding: 16px 24px 24px !important;
      }
    `,
  ],
})
export class CookieBannerComponent implements OnInit {
  isVisible = false;
  private privacyRef?: DialogRef<PrivacyPolicyComponent>;

  constructor(private dialog: Dialog) {}

  ngOnInit(): void {
    const accepted = localStorage.getItem('cookiesAccepted');
    this.isVisible = accepted !== 'true';
  }

  acceptCookies(): void {
    localStorage.setItem('cookiesAccepted', 'true');
    this.isVisible = false;
  }

  openPrivacyPolicy(): void {
    if (this.privacyRef) {
      (
        this.privacyRef as any
      )._containerInstance?._elementRef?.nativeElement?.focus?.();
      return;
    }

    this.privacyRef = this.dialog.open<PrivacyPolicyComponent>(
      PrivacyPolicyComponent,
      {
        width: '650px',
        maxWidth: '90vw',
        disableClose: false,
      }
    );

    this.privacyRef.closed.subscribe(() => {
      this.privacyRef = undefined;
    });
  }
}
