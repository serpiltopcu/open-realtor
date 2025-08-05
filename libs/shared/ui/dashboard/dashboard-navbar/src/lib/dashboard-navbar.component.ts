import { Component, Input } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
@Component({
  selector: 'app-dashboard-navbar',
  templateUrl: './dashboard-navbar.component.html',
  styles: [`.dash-mobile-nav {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.4);
  display: none;
  z-index: 1050;
}
.dash-mobile-nav.open {
  display: block;
}
.dash-mobile-nav__panel {
  width: 260px;
  max-width: 80%;
  height: 100%;
  overflow-y: auto;
  background: #fff;
}
.dash-mobile-nav__panel {
    display: block !important; /* Test amaçlı */
}
`]
})
export class DashboardNavbarComponent {
  @Input() Title: string | undefined;
  isDashNavOpen = false;
  activeLink = '';

  constructor(private router: Router) {
    // aktif route'u ikonlar için güncelle
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e: any) => (this.activeLink = e.urlAfterRedirects || e.url));
  }

  toggleDashNav() {
    this.isDashNavOpen = !this.isDashNavOpen;
  }

  closeDashNav() {
    this.isDashNavOpen = false;
  }
}
