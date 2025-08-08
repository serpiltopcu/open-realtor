import { Dialog } from '@angular/cdk/dialog';
import { Component } from '@angular/core';
import { AuthService } from '@open-realtor/login/data-access';
import {
  PrivacyPolicyComponent,
  CookieBannerComponent,
} from '@open-realtor/layout/ui';
@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styles:[`.clickable-link {
  cursor: pointer;
}`]
})
export class FooterComponent {
  constructor(public dialog: Dialog, public authService: AuthService) {}

  openPrivacyPolicy() {
    this.dialog.open(PrivacyPolicyComponent, {
      width: '70%',
      disableClose: true,
    });
  }

}
