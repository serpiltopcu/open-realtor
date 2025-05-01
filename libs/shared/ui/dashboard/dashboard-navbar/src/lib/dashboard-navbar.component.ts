import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-dashboard-navbar',
  templateUrl: './dashboard-navbar.component.html',
})

export class DashboardNavbarComponent {

  @Input() Title: string | undefined;
}
