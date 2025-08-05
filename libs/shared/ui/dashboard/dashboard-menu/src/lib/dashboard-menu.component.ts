import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-dashboard-menu',
  templateUrl: './dashboard-menu.component.html'
})
export class DashboardMenuComponent {
  @Input() activeLink!: string;
  @Output() menuClick = new EventEmitter<void>();
}
