import { Component } from '@angular/core';
import { AuthService } from '@open-realtor/login/data-access';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  constructor(
    public authService: AuthService
  ) {}
}
