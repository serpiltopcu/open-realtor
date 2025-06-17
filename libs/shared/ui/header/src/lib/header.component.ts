import { Component, HostListener } from '@angular/core';
import { AuthService } from '@open-realtor/login/data-access';
import { Dialog } from '@angular/cdk/dialog';
import { LoginComponent } from '@open-realtor/login/ui';
import { Router } from '@angular/router';
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html'
})
export class HeaderComponent {
  isNavbarCollapsed = false;
  headerClass = 'theme-main-menu menu-overlay menu-style-three sticky-menu';
  isChatOpen = false;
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

  toggleChat() {
    this.isChatOpen = !this.isChatOpen;
  }

  logout() {
    this.authService.logout();
  }

  toggleNavbar() {
    this.isNavbarCollapsed = !this.isNavbarCollapsed;
  }

toggleDropdown() {
  this.isResourcesOpen = !this.isResourcesOpen;
}

handleDropdown(isOpen: boolean) {
  // Sadece masaüstünde hover aktif olsun
  if (window.innerWidth > 768) {
    this.isResourcesOpen = isOpen;
  }
}
}
