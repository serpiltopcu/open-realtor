import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '@open-realtor/shared/services/modal';
import { AuthService } from '@open-realtor/login/data-access';
import { Dialog } from '@angular/cdk/dialog';
import { LoginComponent } from '@open-realtor/login/ui'; // Adjust the path as needed
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styles: [
    `
      .dropdown-menu {
        width: 220px;
        border: none;
        border-radius: 15px;
        box-shadow: 0px 10px 20px rgba(0, 0, 0, 0.1);
        padding: 12px 0;
      }
      .label-text {
        font-weight: 500;
        color: #000;
        text-align: center;
      }
    `,
  ],
})
export class HeaderComponent {
  isNavbarCollapsed = false;
  headerClass = 'theme-main-menu menu-overlay menu-style-three sticky-menu';

  @HostListener('window:scroll', ['$event'])
  onWindowScroll() {
    if (window.pageYOffset > 100) {
      this.headerClass =
        'theme-main-menu menu-overlay menu-style-three sticky-menu fixed';
    } else {
      this.headerClass =
        'theme-main-menu menu-overlay menu-style-three sticky-menu';
    }
  }

  constructor(
    private dialog: Dialog,
    public authService: AuthService
  ) {}

  openLogin() {
   let dialog = this.dialog.open(LoginComponent, {
      width: '650px'
    });

    dialog.closed.subscribe((result) => {
console.log(this.authService.getUser())    });

    
  }

  logout() {
    this.authService.logout();
  }

  toggleNavbar() {
    this.isNavbarCollapsed = !this.isNavbarCollapsed;
  }
}
