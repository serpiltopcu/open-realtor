import { Component, ElementRef, HostListener } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { AuthService } from '@open-realtor/login/data-access';
import { SidebarService } from '@shared/common-methods';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard-header',
  templateUrl: './dashboard-header.component.html',
  styles:[`.img-fluid {
    max-width: 85%;
} .icon-width{width:17px}
    `]
})
export class DashboardHeaderComponent {
  activeLink: string;
  routerSubscription: Subscription;
  sidebarOpen = false;
  sub: Subscription;

  constructor(
    private router: Router,
    private elementRef: ElementRef,
    private sidebarService: SidebarService,
    public authService: AuthService
  ) {
    this.activeLink = '';
    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.activeLink = event.urlAfterRedirects;
      }
    });
    this.sub = this.sidebarService.sidebarOpen$.subscribe((state: boolean) => {
      this.sidebarOpen = state;
       document.body.style.overflow = state ? 'hidden' : 'auto';
    });
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
    this.sub?.unsubscribe();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  closeSidebar() {
    this.sidebarService.close();
  }

   @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.sidebarOpen) return;

    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.sidebarService.close();
    }
  }
}
