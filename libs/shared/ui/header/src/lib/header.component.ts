import { Component, ElementRef, HostListener } from '@angular/core';
import { AuthService } from '@open-realtor/login/data-access';
import { Dialog } from '@angular/cdk/dialog';
import { LoginComponent } from '@open-realtor/login/ui';
import { Router } from '@angular/router';
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styles: [
    `
      .user-dropdown-menu {
        width: 200px;
        inset: 0px 0px auto auto;
        margin: 0px;
        transform: translate3d(0px, 67.3333px, 0px);
        top: 100%;
      }
      .logout-btn-li {
        position: absolute;
        bottom: 2%;
        left: 1%;
      }
      .logout-btn-li a {
        font-family: 'Gordita';
        font-weight: 500;
        line-height: initial;
      }

      .dashboard-btn a {
        background-color: black !important;
        color: white !important;
      }
    `,
  ],
})
export class HeaderComponent {
  isNavbarCollapsed = false;
  headerClass = 'theme-main-menu menu-overlay menu-style-three sticky-menu';
  isChatOpen = false;
  isProfileOpen = false;
  isResourcesOpen = false;
  constructor(
    private dialog: Dialog,
    private elementRef: ElementRef,
    public authService: AuthService,
    public router: Router
  ) {}

  openLogin() {
    this.dialog.open(LoginComponent, {
      width: '650px',
      disableClose: true,
      autoFocus: false,
      restoreFocus: false,
    });
  }

  logout() {
    this.closeAllMenus();
    this.authService.logout();
  }

  onNavItemClick(): void {
    this.closeAllMenus();
  }

  private closeAllMenus(): void {
    this.isNavbarCollapsed = false;
    this.isResourcesOpen = false;

    document.body.classList.remove('menu-open', 'offcanvas-open');
  }

  toggleNavbar() {
    this.isNavbarCollapsed = !this.isNavbarCollapsed;
  }

  toggleDropdown(type: string) {
    if (type === 'P') this.isProfileOpen = !this.isProfileOpen;
    if (type === 'R') this.isResourcesOpen = !this.isResourcesOpen;
  }

  handleDropdown(isOpen: boolean, type: string) {
    if (window.innerWidth > 768) {
      if (type === 'R') this.isResourcesOpen = isOpen;
      if (type === 'P') this.isProfileOpen = isOpen;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isNavbarCollapsed) return;

    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.isNavbarCollapsed = false;
    }
  }
}
