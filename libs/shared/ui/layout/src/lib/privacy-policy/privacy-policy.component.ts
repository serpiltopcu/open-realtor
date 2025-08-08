import { DialogRef } from '@angular/cdk/dialog';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.component.html',
})
export class PrivacyPolicyComponent implements OnInit {
  isVisible = false;
  constructor(private dialogRef: DialogRef<PrivacyPolicyComponent>) {}
  ngOnInit(): void {
    const accepted = localStorage.getItem('cookiesAccepted');
    this.isVisible = accepted !== 'true';
  }

  acceptCookies(): void {
    localStorage.setItem('cookiesAccepted', 'true');
    this.isVisible = false;
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
