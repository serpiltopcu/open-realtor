import { Dialog } from '@angular/cdk/dialog';
import { Component, OnInit } from '@angular/core';
import { PrivacyPolicyComponent } from '../privacy-policy/privacy-policy.component';

@Component({
  selector: 'app-cookie-banner',
  templateUrl: './cookie-banner.component.html',
  styles: [`.cookie-banner {
  position: fixed;
  bottom: 0;
  width: 100%;
  background-color: #2c2c2c;
  color: white;
  padding: 15px;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 9999;
  }
.cookie-banner  a {
    color: #f1c40f;
    text-decoration: underline;
    margin-left: 8px;
  }

.cookie-banner  button {
    background-color: #f1c40f;
    color: black;
    border: none;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;

}
`]
})
export class CookieBannerComponent implements OnInit {
  isVisible = false;

  constructor  ( public dialog: Dialog){}
  ngOnInit(): void {
    const accepted = localStorage.getItem('cookiesAccepted');
    this.isVisible = accepted !== 'true';
  }

  acceptCookies(): void {
    localStorage.setItem('cookiesAccepted', 'true');
    this.isVisible = false;
  }

  openPrivacyPolicy(){
     this.dialog.open(PrivacyPolicyComponent, {
            width: '650px',
            disableClose: true
        });
  }
}
