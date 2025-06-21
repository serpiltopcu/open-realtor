import { Component, HostListener } from '@angular/core';
import { AuthService } from '@open-realtor/login/data-access';
import { Dialog } from '@angular/cdk/dialog';
import { LoginComponent } from '@open-realtor/login/ui';
import { Router } from '@angular/router';
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styles: [
    `.user-dropdown-menu{
  width: 200px;
    inset: 0px 0px auto auto;
    margin: 0px;
    transform: translate3d(0px, 67.3333px, 0px);top: 100%;
}`]
})
export class HeaderComponent {
  isNavbarCollapsed = false;
  headerClass = 'theme-main-menu menu-overlay menu-style-three sticky-menu';
  isChatOpen = false;
  isProfileOpen = false;
  isResourcesOpen = false;
  constructor(
    private dialog: Dialog,
    public authService: AuthService,
    public router: Router
  ) { }

  isHomePage(): boolean {
    return this.router.url === '/' || this.router.url === '/home';
  }

  openLogin() {
    let dialog = this.dialog.open(LoginComponent, {
      width: '650px'
    });

    dialog.closed.subscribe((result) => {
      console.log(this.authService.getUser())
    });
  }


  closeDropdown(): void {
    this.isProfileOpen = false;
  }

  logout() {
    this.authService.logout();
  }

  toggleNavbar() {
    this.isNavbarCollapsed = !this.isNavbarCollapsed;
  }

  toggleDropdown(type: string) {
    if (type === 'P') this.isProfileOpen = !this.isProfileOpen;
    if (type === 'R') this.isResourcesOpen = !this.isResourcesOpen;
  }

  handleDropdown(isOpen: boolean, type: string) {
    // Sadece masaüstünde hover aktif olsun
    if (window.innerWidth > 768) {
      if (type === 'R') this.isResourcesOpen = isOpen;
      if (type === 'P') this.isProfileOpen = isOpen;
    }
  }
}
