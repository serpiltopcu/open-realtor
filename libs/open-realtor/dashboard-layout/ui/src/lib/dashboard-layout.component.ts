import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardCommonMethodService } from '@shared/common-methods';

@Component({
  selector: 'app-dashboard-layout',
  templateUrl: './dashboard-layout.component.html',
})
export class DashboardLayoutComponent {
  scrollVisible: boolean = false;
  isSidebarOpen = false;

  constructor(private refreshService: DashboardCommonMethodService) {}

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (window.scrollY > 100) {
      this.scrollVisible = true;
    } else {
      this.scrollVisible = false;
    }
  }
   toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  refresh() {
  this.refreshService.trigger();
}
}
