import { Component, Input } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import {SidebarService} from '@shared/common-methods';

@Component({
  selector: 'app-dashboard-navbar',
  templateUrl: './dashboard-navbar.component.html',
})
export class DashboardNavbarComponent {
  @Input() Title: string | undefined;
  activeLink = '';

  constructor(private router: Router,
    public sidebarService: SidebarService
  ) {
    // aktif route'u ikonlar için güncelle
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e: any) => (this.activeLink = e.urlAfterRedirects || e.url));
  }

  toggleSidebar(event: MouseEvent) { event.stopPropagation(); 
    this.sidebarService.toggle();
  }

}
