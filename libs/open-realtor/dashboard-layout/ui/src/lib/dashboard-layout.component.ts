import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardCommonMethodService } from '@shared/common-methods';

@Component({
  selector: 'app-dashboard-layout',
  templateUrl: './dashboard-layout.component.html',
})
export class DashboardLayoutComponent {
  scrollVisible: boolean = false;

  constructor(private refreshService: DashboardCommonMethodService) {}

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (window.scrollY > 100) {
      this.scrollVisible = true;
    } else {
      this.scrollVisible = false;
    }
  }
  
  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  refresh() {
  this.refreshService.trigger();
}
}
